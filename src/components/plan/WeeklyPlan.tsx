"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { LevelWithStatus } from "@/lib/content/server";
import type { LevelId } from "@/lib/content/types";
import { toggleCheck, togglePlanDay, useHydrated, useProgress } from "@/lib/progress/store";
import { levelStats } from "@/lib/levelStats";
import { weekKey, weekdayIndex } from "@/lib/dates";

export function WeeklyPlan({ levels }: { levels: LevelWithStatus[] }) {
  const params = useSearchParams();
  const p = useProgress((s) => s);
  const hydrated = useHydrated();
  const fromUrl = params.get("level") as LevelId | null;
  const [picked, setPicked] = useState<LevelId | null>(fromUrl);
  const levelId = picked ?? p.currentLevel;
  const level = levels.find((l) => l.id === levelId) ?? levels[0];

  const week = hydrated ? weekKey() : "";
  const todayIdx = hydrated ? weekdayIndex() : -1;
  const days = p.plan[`${level.id}:${week}`] ?? Array(7).fill(false);
  const checks = p.checks[level.id] ?? Array(level.progressCheck.length).fill(false);
  const stats = levelStats(level, p);
  const checksDone = checks.filter(Boolean).length;
  const readyToMoveUp = checksDone === level.progressCheck.length && stats.percent >= 70;

  return (
    <div className="mt-5 space-y-5">
      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-surface p-1" role="tablist">
        {levels.map((l) => (
          <button
            key={l.id}
            role="tab"
            aria-selected={l.id === level.id}
            onClick={() => setPicked(l.id)}
            className={`flex-1 rounded-xl px-3 py-2 text-sm font-bold ${l.id === level.id ? "text-white" : "text-muted"}`}
            style={l.id === level.id ? { background: l.color } : undefined}
            lang="en"
          >
            {l.cefr}
          </button>
        ))}
      </div>

      <section className="card">
        <div className="flex items-center justify-between">
          <h2 className="section-title">خطة الأسبوع</h2>
          <span className="chip" dir="ltr">
            {week}
          </span>
        </div>
        <ol className="mt-3 space-y-2">
          {level.weeklyPlan.map((d, i) => (
            <li key={d.day}>
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                  i === todayIdx ? "border-brand-400 bg-brand-50/60 dark:bg-brand-900/20" : "border-line"
                } ${days[i] ? "opacity-70" : ""}`}
              >
                <input
                  type="checkbox"
                  className="mt-1 size-5 accent-emerald-600"
                  checked={!!days[i]}
                  onChange={() => togglePlanDay(level.id, week, i)}
                  disabled={!hydrated}
                />
                <span className="flex-1">
                  <span className="block text-sm font-bold">
                    {d.dayAr} {i === todayIdx && <span className="text-brand-600">(اليوم)</span>}
                  </span>
                  <span className={`block leading-7 ${days[i] ? "line-through" : ""}`}>{d.task}</span>
                </span>
              </label>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-muted">
          أنجزت {days.filter(Boolean).length} من 7 أيام هذا الأسبوع.
        </p>
      </section>

      <section className="card">
        <h2 className="section-title">✅ تقييم التقدّم ({level.cefr})</h2>
        <p className="mt-1 text-sm text-muted">أجب بصدق. عندما تستطيع كل هذا وتكمل 70% من الدروس، انتقل إلى المستوى التالي.</p>
        <ul className="mt-3 space-y-2">
          {level.progressCheck.map((q, i) => (
            <li key={q}>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-canvas">
                <input
                  type="checkbox"
                  className="mt-1 size-5 accent-emerald-600"
                  checked={!!checks[i]}
                  onChange={() => toggleCheck(level.id, i, level.progressCheck.length)}
                />
                <span className="leading-7">{q}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="mt-3 grid grid-cols-2 gap-3 text-center text-sm">
          <div className="rounded-xl bg-canvas p-3">
            <p className="text-muted">الدروس المكتملة</p>
            <p className="text-xl font-bold" dir="ltr">
              {stats.percent}%
            </p>
          </div>
          <div className="rounded-xl bg-canvas p-3">
            <p className="text-muted">أسئلة التقييم</p>
            <p className="text-xl font-bold" dir="ltr">
              {checksDone}/{level.progressCheck.length}
            </p>
          </div>
        </div>
        {readyToMoveUp && (
          <p className="mt-3 rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-900 dark:bg-emerald-900/25 dark:text-emerald-100">
            🎉 أنت جاهز للانتقال! خذ <Link href="/placement" className="underline">اختبار المستوى</Link> للتأكد.
          </p>
        )}
      </section>

      <section className="card text-sm leading-7">
        <h2 className="section-title mb-2">📏 كيف تقيس تقدّمك</h2>
        <ul className="list-inside list-disc space-y-1">
          <li>كل 4 أسابيع: خذ اختبار تحديد مستوى مجانيًا (مثل EF SET أو Cambridge أو British Council) أو اختبارنا.</li>
          <li>كل شهر: سجّل حديثًا لمدة دقيقتين وقارنه بتسجيل الشهر الماضي.</li>
          <li>احتفظ بدفتر يوميات وقارن نصوصك القديمة بالجديدة.</li>
          <li>تتبّع ساعاتك الأسبوعية وعدد الكلمات الجديدة.</li>
          <li>في نهاية كل مستوى: اختبار تجريبي كامل. انتقل عندما تحصل على 70–75% باستمرار.</li>
        </ul>
      </section>
    </div>
  );
}
