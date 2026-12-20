"use client";

import Link from "next/link";
import type { LevelWithStatus } from "@/lib/content/server";
import { liveStreak, useHydrated, useProgress } from "@/lib/progress/store";
import { levelLessons, levelStats } from "@/lib/levelStats";
import { lastNDays } from "@/lib/dates";

export function ProgressView({ levels }: { levels: LevelWithStatus[] }) {
  const p = useProgress((s) => s);
  const hydrated = useHydrated();
  if (!hydrated) return <div className="card h-64 animate-pulse" />;

  const days = lastNDays(84); // 12 weeks
  const studiedDays = Object.keys(p.activity).length;
  const cards = Object.values(p.cards);
  const mature = cards.filter((c) => c.interval >= 21).length;
  const tests = levels.flatMap((l) =>
    levelLessons(l)
      .map((x) => ({ ...x, level: l, lp: p.lessons[`${l.id}/${x.slug}`] }))
      .filter((x) => x.lp?.testScore !== undefined),
  );

  return (
    <>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Box label="السلسلة الحالية" value={`🔥 ${liveStreak(p)}`} />
        <Box label="أطول سلسلة" value={`🏆 ${p.streak.longest}`} />
        <Box label="أيام الدراسة" value={`📅 ${studiedDays}`} />
        <Box label="كلمات محفوظة جيدًا" value={`🧠 ${mature}/${cards.length}`} />
      </section>

      <section className="card">
        <h2 className="section-title mb-3">نشاط آخر 12 أسبوعًا</h2>
        <div className="grid grid-flow-col grid-rows-7 gap-1" dir="ltr" aria-label="خريطة النشاط">
          {days.map((d) => {
            const n = p.activity[d] ?? 0;
            const shade = n === 0 ? "bg-canvas" : n < 3 ? "bg-brand-200" : n < 8 ? "bg-brand-400" : "bg-brand-600";
            return <div key={d} className={`aspect-square rounded-sm ${shade}`} title={`${d}: ${n}`} />;
          })}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title mb-3">المستويات</h2>
        <ul className="space-y-3">
          {levels.map((l) => {
            const s = levelStats(l, p);
            return (
              <li key={l.id}>
                <div className="flex justify-between text-sm">
                  <Link href={`/levels/${l.id}`} className="font-bold hover:underline">
                    <bdi lang="en">{l.cefr}</bdi> · {l.title.ar}
                  </Link>
                  <span dir="ltr" className="text-muted">
                    {s.completed}/{s.total} ({s.percent}%)
                  </span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-canvas">
                  <div className="h-full rounded-full" style={{ width: `${s.percent}%`, background: l.color }} />
                </div>
              </li>
            );
          })}
        </ul>
        {p.placement && (
          <p className="mt-4 text-sm text-muted">
            آخر اختبار تحديد مستوى: <bdi lang="en">{p.placement.level.toUpperCase()}</bdi> ({Math.round(p.placement.score * 100)}%) —{" "}
            {new Date(p.placement.date).toLocaleDateString("ar")}
          </p>
        )}
      </section>

      {tests.length > 0 && (
        <section className="card">
          <h2 className="section-title mb-3">نتائج اختبارات الدروس</h2>
          <ul className="divide-y divide-line text-sm">
            {tests.map((x) => (
              <li key={`${x.level.id}/${x.slug}`} className="flex items-center justify-between py-2">
                <Link href={`/levels/${x.level.id}/${x.slug}`} className="hover:underline">
                  {x.title.ar}
                </Link>
                <span className={`font-bold ${x.lp!.testScore! >= 0.7 ? "text-emerald-600" : "text-amber-600"}`} dir="ltr">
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

function Box({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-extrabold">{value}</p>
    </div>
  );
}
