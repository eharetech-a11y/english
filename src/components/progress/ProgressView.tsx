"use client";

import Link from "next/link";
import type { LevelWithStatus } from "@/lib/content/server";
import { liveStreak, useHydrated, useProgress } from "@/lib/progress/store";
import { levelLessons, levelStats, localTitle } from "@/lib/levelStats";
import { lastNDays } from "@/lib/dates";
import { tr, useUiLang } from "@/lib/i18n";

export function ProgressView({ levels }: { levels: LevelWithStatus[] }) {
  const lang = useUiLang();
  const p = useProgress((s) => s);
  const hydrated = useHydrated();

  const heading = <h1 className="text-2xl font-extrabold">{tr(lang, "التقدّم", "Progress")}</h1>;
  if (!hydrated)
    return (
      <>
        {heading}
        <div className="card h-64 animate-pulse" />
      </>
    );

  const days = lastNDays(84); // 12 weeks
  const cards = Object.values(p.cards);
  const mature = cards.filter((c) => c.interval >= 21).length;
  const tests = levels.flatMap((l) =>
    levelLessons(l)
      .map((x) => ({ ...x, level: l, lp: p.lessons[`${l.id}/${x.slug}`] }))
      .filter((x) => x.lp?.testScore !== undefined),
  );

  return (
    <>
      {heading}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Box label={tr(lang, "السلسلة الحالية", "Current streak")} value={liveStreak(p)} accent />
        <Box label={tr(lang, "أطول سلسلة", "Longest streak")} value={p.streak.longest} />
        <Box label={tr(lang, "أيام الدراسة", "Study days")} value={Object.keys(p.activity).length} />
        <Box label={tr(lang, "كلمات محفوظة", "Words learned")} value={`${mature}/${cards.length}`} />
      </section>

      <section className="card">
        <h2 className="section-title mb-4">{tr(lang, "آخر 12 أسبوعًا", "Last 12 weeks")}</h2>
        <div className="grid grid-flow-col grid-rows-7 gap-1" dir="ltr">
          {days.map((d) => {
            const n = p.activity[d] ?? 0;
            const shade = n === 0 ? "bg-soft" : n < 3 ? "bg-brand-200" : n < 8 ? "bg-brand-400" : "bg-brand-500";
            return <div key={d} className={`aspect-square rounded-sm ${shade}`} title={`${d}: ${n}`} />;
          })}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title mb-4">{tr(lang, "المستويات", "Levels")}</h2>
        <ul className="space-y-4">
          {levels.map((l) => {
            const s = levelStats(l, p);
            return (
              <li key={l.id}>
                <div className="flex justify-between text-sm">
                  <Link href={`/levels/${l.id}`} className="font-semibold hover:underline">
                    <bdi lang="en">{l.cefr}</bdi> · <bdi>{localTitle(l.title, lang)}</bdi>
                  </Link>
                  <span dir="ltr" className="text-muted">
                    {s.completed}/{s.total}
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-soft">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${s.percent}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        {p.placement && (
          <p className="mt-4 text-sm text-muted">
            {tr(lang, "آخر اختبار تحديد مستوى", "Last placement test")}: <bdi lang="en">{p.placement.level.toUpperCase()}</bdi> (
            {Math.round(p.placement.score * 100)}%)
          </p>
        )}
      </section>

      {tests.length > 0 && (
        <section className="card">
          <h2 className="section-title mb-2">{tr(lang, "نتائج الاختبارات", "Test results")}</h2>
          <ul className="divide-y divide-line text-sm">
            {tests.map((x) => (
              <li key={`${x.level.id}/${x.slug}`} className="flex items-center justify-between gap-3 py-2.5">
                <Link href={`/levels/${x.level.id}/${x.slug}`} className="hover:underline">
                  <bdi>{localTitle(x.title, lang)}</bdi>
                </Link>
                <span className={`font-bold ${x.lp!.testScore! >= 0.7 ? "text-brand-500" : "text-accent-500"}`} dir="ltr">
                  {Math.round(x.lp!.testScore! * 100)}%
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Box({ label, value, accent }: { label: string; value: React.ReactNode; accent?: boolean }) {
  return (
    <div className="card p-4">
      <p className={`text-2xl font-extrabold ${accent ? "text-accent-500" : ""}`} dir="ltr">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-muted">{label}</p>
    </div>
  );
}
