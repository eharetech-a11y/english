"use client";

import Link from "next/link";
import type { LevelWithStatus } from "@/lib/content/server";
import { useProgress } from "@/lib/progress/store";
import { levelStats, levelSummary, localTitle } from "@/lib/levelStats";
import { arrow, tr, useUiLang } from "@/lib/i18n";

export function LevelCards({ levels }: { levels: LevelWithStatus[] }) {
  const lang = useUiLang();
  const p = useProgress((s) => s);
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-2xl font-extrabold">{tr(lang, "المستويات", "Levels")}</h1>
      <p className="mt-1 text-muted">
        {tr(lang, "من الصفر حتى B2 في حوالي 15–22 شهرًا، بمعدل ساعة إلى ساعتين يوميًا.", "From zero to B2 in about 15–22 months at 1–2 hours a day.")}
      </p>
      <ul className="mt-6 space-y-3">
        {levels.map((l) => {
          const s = levelStats(l, p);
          const current = p.currentLevel === l.id;
          return (
            <li key={l.id}>
              <Link
                href={`/levels/${l.id}`}
                className={`card flex items-center gap-4 transition hover:border-brand-300 ${current ? "border-accent-500" : ""}`}
              >
                <span
                  className={`grid h-14 w-16 shrink-0 place-items-center rounded-xl text-lg font-extrabold ${
                    current ? "bg-accent-500 text-white" : "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"
                  }`}
                  lang="en"
                >
                  {l.cefr}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold" dir="auto">{localTitle(l.title, lang)}</p>
                  <p className="text-sm text-muted" dir="auto">{levelSummary(l, lang)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-soft">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${s.percent}%` }} />
                    </div>
                    <span className="text-xs text-muted" dir="ltr">
                      {s.completed}/{s.total}
                    </span>
                  </div>
                </div>
                <span className="text-muted">{arrow(lang)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
