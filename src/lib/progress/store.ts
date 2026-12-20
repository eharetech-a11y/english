"use client";

import { useSyncExternalStore } from "react";
import { kvGet, kvPeek, kvSet } from "@/lib/storage/kv";
import { dayKey, daysBetween } from "@/lib/dates";
import { newCard, review, type Card, type Grade } from "@/lib/srs";
import type { LevelId, VocabItem } from "@/lib/content/types";
import { mergeProgress } from "./merge";
import { scheduleSync } from "./sync";

/**
 * Local-first progress store.
 * - Source of truth is IndexedDB (mirrored to localStorage for an instant first paint).
 * - Components read it with useProgress(selector) (useSyncExternalStore).
 * - When cloud sync is enabled, every change is pushed in the background (see sync.ts).
 */

export interface LessonProgress {
  steps: string[];
  practiceScore?: number;
  testScore?: number;
  completedAt?: string;
}

export interface Progress {
  version: 1;
  currentLevel: LevelId;
  lessons: Record<string, LessonProgress>; // key: "<level>/<slug>"
  streak: { current: number; longest: number; lastDay?: string };
  activity: Record<string, number>; // dayKey -> actions done that day
  cards: Record<string, Card>;
  placement?: { level: LevelId; date: string; score: number };
  plan: Record<string, boolean[]>; // "<level>:<isoWeek>" -> 7 days done
  checks: Record<string, boolean[]>; // level -> progress-check answers
  settings: { rate: number; voice?: string; dailyGoal: number };
  updatedAt: number;
}

const KEY = "progress";

export const defaultProgress: Progress = {
  version: 1,
  currentLevel: "a0-a1",
  lessons: {},
  streak: { current: 0, longest: 0 },
  activity: {},
  cards: {},
  plan: {},
  checks: {},
  settings: { rate: 0.9, dailyGoal: 10 },
  updatedAt: 0,
};

let state: Progress = defaultProgress;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const peek = kvPeek<Progress>(KEY);
  if (peek) state = { ...defaultProgress, ...peek };
  void kvGet<Progress>(KEY).then((stored) => {
    if (stored && stored.updatedAt > state.updatedAt) {
      state = { ...defaultProgress, ...stored };
      emit();
    }
  });
  emit();
}

function subscribe(listener: () => void) {
  hydrate();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getProgress(): Progress {
  return state;
}

function setProgress(update: (p: Progress) => Progress) {
  hydrate();
  state = { ...update(state), updatedAt: Date.now() };
  void kvSet(KEY, state);
  scheduleSync(state);
  emit();
}

/** Replace local state with a merged copy (used after downloading from the server). */
export function applyRemote(remote: Progress) {
  state = mergeProgress(state, remote);
  void kvSet(KEY, state);
  emit();
}

/** Subscribe to a slice of progress. Server render and the first client render get the defaults. */
export function useProgress<T>(selector: (p: Progress) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(defaultProgress),
  );
}

/** True once the client store has loaded (avoids showing "0 day streak" flashes). */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => hydrated,
    () => false,
  );
}

/* ------------------------------ Actions ------------------------------ */

/** Counts as study for today and updates the daily streak. */
export function recordActivity(amount = 1) {
  setProgress((p) => {
    const today = dayKey();
    const { lastDay, current, longest } = p.streak;
    let next = current;
    if (lastDay !== today) {
      next = lastDay && daysBetween(lastDay, today) === 1 ? current + 1 : 1;
    }
    return {
      ...p,
      streak: { current: next, longest: Math.max(longest, next), lastDay: today },
      activity: { ...p.activity, [today]: (p.activity[today] ?? 0) + amount },
    };
  });
}

/** Streak shown to the user: 0 if they missed yesterday and today. */
export function liveStreak(p: Progress): number {
  if (!p.streak.lastDay) return 0;
  return daysBetween(p.streak.lastDay, dayKey()) <= 1 ? p.streak.current : 0;
}

export function lessonKey(level: string, slug: string) {
  return `${level}/${slug}`;
}

export function completeStep(level: LevelId, slug: string, step: string) {
  const key = lessonKey(level, slug);
  const existing = state.lessons[key];
  if (existing?.steps.includes(step)) return;
  setProgress((p) => {
    const lp = p.lessons[key] ?? { steps: [] };
    return { ...p, lessons: { ...p.lessons, [key]: { ...lp, steps: [...lp.steps, step] } } };
  });
  recordActivity();
}

export function savePracticeScore(level: LevelId, slug: string, score: number) {
  const key = lessonKey(level, slug);
  setProgress((p) => {
    const lp = p.lessons[key] ?? { steps: [] };
    return {
      ...p,
      lessons: { ...p.lessons, [key]: { ...lp, practiceScore: Math.max(lp.practiceScore ?? 0, score) } },
    };
  });
}

export const PASS_MARK = 0.7;

/** Saves the end-of-lesson test. Passing (>= 70%) marks the lesson complete. */
export function saveTestScore(level: LevelId, slug: string, score: number) {
  const key = lessonKey(level, slug);
  setProgress((p) => {
    const lp = p.lessons[key] ?? { steps: [] };
    const passed = score >= PASS_MARK;
    return {
      ...p,
      lessons: {
        ...p.lessons,
        [key]: {
          ...lp,
          testScore: Math.max(lp.testScore ?? 0, score),
          completedAt: lp.completedAt ?? (passed ? new Date().toISOString() : undefined),
        },
      },
    };
  });
  recordActivity(2);
}

/** Adds a lesson's vocabulary to the flashcard deck (existing cards keep their schedule). */
export function addCards(level: LevelId, slug: string, items: VocabItem[]) {
  setProgress((p) => {
    const cards = { ...p.cards };
    for (const v of items) {
      const id = `${level}/${slug}/${v.word.toLowerCase()}`;
      if (!cards[id]) {
        cards[id] = newCard({
          id,
          word: v.word,
          meaning: v.ar ?? v.definition ?? "",
          ipa: v.ipa,
          emoji: v.emoji,
          example: level === "a0-a1" ? { en: v.example.en, ar: v.example.ar } : { en: v.example.en },
          level,
          lesson: slug,
        });
      }
    }
    return { ...p, cards };
  });
}

export function reviewCard(id: string, grade: Grade) {
  setProgress((p) => {
    const card = p.cards[id];
    if (!card) return p;
    return { ...p, cards: { ...p.cards, [id]: review(card, grade) } };
  });
  recordActivity();
}

export function setCurrentLevel(level: LevelId) {
  setProgress((p) => ({ ...p, currentLevel: level }));
}

export function savePlacement(level: LevelId, score: number) {
  setProgress((p) => ({
    ...p,
    currentLevel: level,
    placement: { level, score, date: new Date().toISOString() },
  }));
  recordActivity(2);
}

export function togglePlanDay(level: LevelId, week: string, day: number) {
  setProgress((p) => {
    const key = `${level}:${week}`;
    const days = [...(p.plan[key] ?? Array(7).fill(false))];
    days[day] = !days[day];
    return { ...p, plan: { ...p.plan, [key]: days } };
  });
}

export function toggleCheck(level: LevelId, index: number, size: number) {
  setProgress((p) => {
    const list = [...(p.checks[level] ?? Array(size).fill(false))];
    list[index] = !list[index];
    return { ...p, checks: { ...p.checks, [level]: list } };
  });
}

export function updateSettings(patch: Partial<Progress["settings"]>) {
  setProgress((p) => ({ ...p, settings: { ...p.settings, ...patch } }));
}

export function exportProgress(): string {
  return JSON.stringify(state, null, 2);
}

export function importProgress(json: string) {
  const parsed = JSON.parse(json) as Progress;
  if (parsed.version !== 1) throw new Error("Unsupported file");
  applyRemote(parsed);
}

export function resetProgress() {
  setProgress(() => ({ ...defaultProgress }));
}
