"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { LevelWithStatus } from "@/lib/content/server";
import type { LevelId } from "@/lib/content/types";
import { toggleCheck, togglePlanDay, useHydrated, useProgress } from "@/lib/progress/store";
import { levelStats } from "@/lib/levelStats";
import { weekKey, weekdayIndex } from "@/lib/dates";
import { dirOf, levelLang, tr } from "@/lib/i18n";

/** The page language follows the selected level (Arabic only for A0–A1). */
export function WeeklyPlan({ levels }: { levels: LevelWithStatus[] }) {
  const params = useSearchParams();
  const p = useProgress((s) => s);
  const hydrated = useHydrated();
  const [picked, setPicked] = useState<LevelId | null>(params.get("level") as LevelId | null);
  const level = levels.find((l) => l.id === (picked ?? p.currentLevel)) ?? levels[0];
  const lang = levelLang(level.id);

  const week = hydrated ? weekKey() : "";
  const todayIdx = hydrated ? weekdayIndex() : -1;
  const days = p.plan[`${level.id}:${week}`] ?? Array(7).fill(false);
  const checks = p.checks[level.id] ?? Array(level.progressCheck.length).fill(false);
  const stats = levelStats(level, p);
  const checksDone = checks.filter(Boolean).length;
  const ready = checksDone === level.progressCheck.length && stats.percent >= 70;

  const routine = [
    [15, tr(lang, "المفردات (البطاقات والمراجعة)", "Vocabulary (flashcards + review)")],
    [15, tr(lang, "القواعد (موضوع واحد + تمارين)", "Grammar (one topic + exercises)")],
    [20, tr(lang, "الاستماع + 10 دقائق ظل", "Listening + 10 min shadowing")],
    [15, tr(lang, "المحادثة (تكلّم، سجّل صوتك)", "Speaking (talk, record yourself)")],
    [10, tr(lang, "القراءة أو الكتابة (بالتناوب)", "Reading or writing (alternate days)")],
  ] as const;

  return (
    <div lang={lang} dir={dirOf(lang)} className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <div>
        <h1 className="text-2xl font-extrabold">{tr(lang, "الخطة الأسبوعية", "Weekly plan")}</h1>
        <p className="mt-1 text-sm text-muted">
          {tr(lang, "علّم على كل يوم تنجزه، وراجع أسئلة التقييم قبل الانتقال إلى المستوى التالي.", "Tick off each day you complete, and use the progress check before moving up a level.")}
        </p>
      </div>

      <div className="flex gap-1 rounded-xl bg-soft p-1" role="tablist" dir="ltr">
        {levels.map((l) => (
          <button
            key={l.id}
            role="tab"
            aria-selected={l.id === level.id}
            onClick={() => setPicked(l.id)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition ${l.id === level.id ? "bg-surface text-brand-600 shadow-sm dark:text-brand-300" : "text-muted"}`}
            lang="en"
          >
            {l.cefr}
          </button>
        ))}
      </div>

      <section className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">{tr(lang, "هذا الأسبوع", "This week")}</h2>
          <span className="text-sm text-muted" dir="ltr">
            {days.filter(Boolean).length}/7
          </span>
        </div>
        <ol className="divide-y divide-line">
          {level.weeklyPlan.map((d, i) => (
            <li key={d.day}>
              <label className="flex cursor-pointer items-start gap-3 py-3">
                <input
                  type="checkbox"
                  className="mt-1 size-5 shrink-0 accent-brand-500"
                  checked={!!days[i]}
                  onChange={() => togglePlanDay(level.id, week, i)}
                  disabled={!hydrated}
                />
                <span className="flex-1">
                  <span className={`block text-sm font-semibold ${i === todayIdx ? "text-accent-500" : "text-muted"}`}>
                    {d.day}
                    {i === todayIdx && ` · ${tr(lang, "اليوم", "Today")}`}
                  </span>
                  <span className={`block leading-7 ${days[i] ? "text-muted line-through" : ""}`}>{d.task}</span>
                </span>
              </label>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h2 className="section-title mb-3">{tr(lang, "الروتين اليومي (60–90 دقيقة)", "Daily routine (60–90 min)")}</h2>
        <ul className="space-y-2">
          {routine.map(([min, label]) => (
            <li key={label} className="flex items-center gap-3">
              <span className="w-14 shrink-0 text-sm font-bold text-brand-500">{tr(lang, `${min} د`, `${min} min`)}</span>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 className="section-title">
          {tr(lang, "تقييم التقدّم", "Progress check")} · <bdi lang="en">{level.cefr}</bdi>
        </h2>
        <ul className="mt-3 space-y-1">
          {level.progressCheck.map((q, i) => (
            <li key={q}>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg py-1.5">
                <input
                  type="checkbox"
                  className="mt-1 size-5 shrink-0 accent-brand-500"
                  checked={!!checks[i]}
                  onChange={() => toggleCheck(level.id, i, level.progressCheck.length)}
                />
                <span className="leading-7">{q}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-3 text-center text-sm">
          <div className="rounded-xl bg-soft p-3">
            <p className="text-muted">{tr(lang, "الدروس المكتملة", "Lessons done")}</p>
            <p className="text-xl font-bold" dir="ltr">
              {stats.percent}%
            </p>
          </div>
          <div className="rounded-xl bg-soft p-3">
            <p className="text-muted">{tr(lang, "أسئلة التقييم", "Checks")}</p>
            <p className="text-xl font-bold" dir="ltr">
              {checksDone}/{level.progressCheck.length}
            </p>
          </div>
        </div>
        {ready && (
          <p className="mt-3 rounded-xl bg-accent-50 p-3 font-semibold text-accent-600 dark:bg-accent-500/15 dark:text-accent-100">
            {tr(lang, "أنت جاهز للانتقال! تأكد عبر ", "You're ready to move up! Confirm with the ")}
            <Link href="/placement" className="underline">
              {tr(lang, "اختبار المستوى", "placement test")}
            </Link>
            .
          </p>
        )}
      </section>
    </div>
  );
}
