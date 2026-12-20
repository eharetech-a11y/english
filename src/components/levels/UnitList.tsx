"use client";

import Link from "next/link";
import type { LevelWithStatus } from "@/lib/content/server";
import { setCurrentLevel, useHydrated, useProgress } from "@/lib/progress/store";
import { localTitle } from "@/lib/levelStats";
import { levelLang, tr } from "@/lib/i18n";
import { IconCheck } from "../Icons";

export function UnitList({ level }: { level: LevelWithStatus }) {
  const lang = levelLang(level.id);
  const lessons = useProgress((p) => p.lessons);
  const currentLevel = useProgress((p) => p.currentLevel);
  const hydrated = useHydrated();
  let n = 0;

  return (
    <div className="space-y-4">
      {hydrated && currentLevel !== level.id && (
        <button className="btn-ghost w-full" onClick={() => setCurrentLevel(level.id)}>
          {tr(lang, `اجعل ${level.cefr} مستواي الحالي`, `Make ${level.cefr} my current level`)}
        </button>
      )}
      {level.units.map((unit, ui) => {
        const done = unit.lessons.filter((l) => lessons[`${level.id}/${l.slug}`]?.completedAt).length;
        return (
          <section key={unit.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">{tr(lang, `الوحدة ${ui + 1}`, `Unit ${ui + 1}`)}</p>
                <h2 className="mt-0.5 text-lg font-bold">{localTitle(unit.title, lang)}</h2>
                <p className="mt-1 text-sm leading-6 text-muted">{unit.description}</p>
              </div>
              <span className="chip shrink-0" dir="ltr">
                {done}/{unit.lessons.length}
              </span>
            </div>
            <ol className="mt-3 divide-y divide-line">
              {unit.lessons.map((l) => {
                n += 1;
                const lp = lessons[`${level.id}/${l.slug}`];
                const status = lp?.completedAt ? "done" : lp?.steps.length ? "started" : "new";
                const inner = (
                  <>
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
                        status === "done"
                          ? "bg-brand-500 text-white"
                          : status === "started"
                            ? "border-2 border-brand-500 text-brand-600 dark:text-brand-300"
                            : "bg-soft text-muted"
                      }`}
                    >
                      {status === "done" ? <IconCheck size={16} /> : n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{localTitle(l.title, lang)}</span>
                      {lang === "ar" && (
                        <span lang="en" className="block text-xs text-muted">
                          {l.title.en}
                        </span>
                      )}
                    </span>
                    {!l.available ? (
                      <span className="chip">{tr(lang, "قريبًا", "Soon")}</span>
                    ) : status === "started" ? (
                      <span className="text-xs font-semibold text-brand-500" dir="ltr">
                        {lp!.steps.length}/9
                      </span>
                    ) : null}
                  </>
                );
                return (
                  <li key={l.slug}>
                    {l.available ? (
                      <Link href={`/levels/${level.id}/${l.slug}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-soft">
                        {inner}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 py-3 opacity-50">{inner}</div>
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
