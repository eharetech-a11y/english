"use client";

import Link from "next/link";
import type { LevelWithStatus } from "@/lib/content/server";
import { setCurrentLevel, useProgress } from "@/lib/progress/store";

export function UnitList({ level }: { level: LevelWithStatus }) {
  const lessons = useProgress((p) => p.lessons);
  const currentLevel = useProgress((p) => p.currentLevel);
  let n = 0;

  return (
    <div className="space-y-4">
      {currentLevel !== level.id && (
        <button className="btn-ghost w-full" onClick={() => setCurrentLevel(level.id)}>
          اجعل {level.cefr} مستواي الحالي
        </button>
      )}
      {level.units.map((unit, ui) => {
        const done = unit.lessons.filter((l) => lessons[`${level.id}/${l.slug}`]?.completedAt).length;
        return (
          <section key={unit.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-muted">الوحدة {ui + 1}</p>
                <h2 className="text-lg font-bold">{level.explanationLang === "ar" ? unit.title.ar : unit.title.en}</h2>
                <p lang="en" className="text-sm text-muted">
                  {level.explanationLang === "ar" ? unit.title.en : unit.title.ar}
                </p>
              </div>
              <span className="chip" dir="ltr">
                {done}/{unit.lessons.length}
              </span>
            </div>
            <p className="mt-2 text-sm leading-7 text-muted">{unit.description}</p>
            <ol className="mt-3 divide-y divide-line">
              {unit.lessons.map((l) => {
                n += 1;
                const lp = lessons[`${level.id}/${l.slug}`];
                const status = lp?.completedAt ? "done" : lp?.steps.length ? "started" : "new";
                const inner = (
                  <>
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${
                        status === "done"
                          ? "bg-emerald-500 text-white"
                          : status === "started"
                            ? "bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200"
                            : "bg-canvas text-muted"
                      }`}
                    >
                      {status === "done" ? "✓" : n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{level.explanationLang === "ar" ? l.title.ar : l.title.en}</span>
                      <span lang="en" className="block text-xs text-muted">
                        {level.explanationLang === "ar" ? l.title.en : l.title.ar}
                      </span>
                    </span>
                    {!l.available ? (
                      <span className="chip">قريبًا</span>
                    ) : status === "started" ? (
                      <span className="text-xs font-medium text-brand-600" dir="ltr">
                        {lp!.steps.length}/9
                      </span>
                    ) : null}
                  </>
                );
                return (
                  <li key={l.slug}>
                    {l.available ? (
                      <Link href={`/levels/${level.id}/${l.slug}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-canvas">
                        {inner}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 py-3 opacity-60">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
