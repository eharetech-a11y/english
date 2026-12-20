"use client";

import Link from "next/link";
import type { LevelWithStatus } from "@/lib/content/server";
import { useProgress } from "@/lib/progress/store";
import { levelStats } from "@/lib/levelStats";

export function LevelCards({ levels }: { levels: LevelWithStatus[] }) {
  const p = useProgress((s) => s);
  return (
    <ul className="mt-5 grid gap-4 sm:grid-cols-2">
      {levels.map((l) => {
        const s = levelStats(l, p);
        const current = p.currentLevel === l.id;
        return (
          <li key={l.id}>
            <Link
              href={`/levels/${l.id}`}
              className={`card block h-full transition hover:-translate-y-0.5 hover:shadow-md ${current ? "ring-2 ring-brand-500" : ""}`}
            >
              <div className="flex items-start justify-between">
                <span className="rounded-xl px-3 py-1 text-lg font-extrabold text-white" style={{ background: l.color }} lang="en">
                  {l.cefr}
                </span>
                {current && <span className="chip border-brand-300 text-brand-700 dark:text-brand-300">مستواك الحالي</span>}
              </div>
              <h2 className="mt-3 text-xl font-bold">{l.title.ar}</h2>
              <p lang="en" className="text-sm text-muted">
                {l.title.en}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="chip">⏳ {l.duration}</span>
                <span className="chip">🔤 {l.words}</span>
                <span className="chip">{l.explanationLang === "ar" ? "🇸🇦 الشرح بالعربية" : "🇬🇧 الشرح بالإنجليزية + تلميحات عربية"}</span>
              </div>
              <ul className="mt-3 list-inside list-disc text-sm leading-7 text-muted">
                {l.goals.slice(0, 3).map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-muted">
                  <span>{l.units.length} وحدات</span>
                  <span dir="ltr">
                    {s.completed}/{s.total}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-canvas">
                  <div className="h-full rounded-full" style={{ width: `${s.percent}%`, background: l.color }} />
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
