import type { LevelWithStatus } from "@/lib/content/server";
import type { Progress } from "@/lib/progress/store";

/** Pure helpers shared by client components (no server imports at runtime). */

export function levelLessons(level: LevelWithStatus) {
  return level.units.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u.id })));
}

export function levelStats(level: LevelWithStatus, p: Progress) {
  const all = levelLessons(level);
  const available = all.filter((l) => l.available);
  const completed = all.filter((l) => p.lessons[`${level.id}/${l.slug}`]?.completedAt);
  return {
    total: all.length,
    available: available.length,
    completed: completed.length,
    percent: all.length ? Math.round((completed.length / all.length) * 100) : 0,
  };
}

/** The first available lesson not yet completed (where "Continue" should go). */
export function nextLesson(level: LevelWithStatus, p: Progress) {
  return levelLessons(level).find((l) => l.available && !p.lessons[`${level.id}/${l.slug}`]?.completedAt) ?? null;
}

/** Arabic title only on Arabic pages (A0–A1); English everywhere else. */
export function localTitle(title: { en: string; ar?: string }, lang: "ar" | "en") {
  return lang === "ar" && title.ar ? title.ar : title.en;
}

/** "duration · words" in the page language (A0–A1 stores English versions separately). */
export function levelSummary(level: { duration: string; words: string; durationEn?: string; wordsEn?: string }, lang: "ar" | "en") {
  return lang === "en" && level.durationEn ? `${level.durationEn} · ${level.wordsEn ?? level.words}` : `${level.duration} · ${level.words}`;
}
