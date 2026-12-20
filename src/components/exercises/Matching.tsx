"use client";

import { useMemo, useState } from "react";
import type { MatchExercise } from "@/lib/content/types";
import { shuffle } from "@/lib/shuffle";
import { t } from "../lesson/strings";
import { useLessonLang } from "../lesson/LessonLang";

/** Tap a left item, then its match. Wrong taps count as mistakes; all-correct-first-try = correct. */
export function Matching({ ex, onAnswer }: { ex: MatchExercise; onAnswer: (correct: boolean) => void }) {
  const { lang } = useLessonLang();
  const rights = useMemo(() => shuffle(ex.pairs.map((p) => p.right), ex.id), [ex]);
  const [selected, setSelected] = useState<number | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [mistakes, setMistakes] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);

  function pickRight(right: string) {
    if (selected === null) return;
    if (ex.pairs[selected].right === right) {
      const next = new Set(matched).add(selected);
      setMatched(next);
      setSelected(null);
      if (next.size === ex.pairs.length) onAnswer(mistakes === 0);
    } else {
      setMistakes((m) => m + 1);
      setFlash(right);
      setTimeout(() => setFlash(null), 500);
    }
  }

  const matchedRights = new Set([...matched].map((i) => ex.pairs[i].right));
  const done = matched.size === ex.pairs.length;

  return (
    <div>
      <p className="mb-3 text-sm text-muted">{t("matchHint", lang)}</p>
      <div className="grid grid-cols-2 gap-3" dir="ltr">
        <ul className="space-y-2">
          {ex.pairs.map((p, i) => (
            <li key={p.left}>
              <button
                type="button"
                lang="en"
                disabled={matched.has(i)}
                onClick={() => setSelected(i)}
                className={`min-h-12 w-full rounded-xl border-2 px-3 py-2 font-semibold transition ${
                  matched.has(i)
                    ? "border-emerald-400 bg-emerald-50 opacity-70 dark:bg-emerald-900/30"
                    : selected === i
                      ? "border-brand-500 bg-brand-50 dark:bg-brand-900/40"
                      : "border-line bg-surface hover:border-brand-300"
                }`}
              >
                {p.left}
              </button>
            </li>
          ))}
        </ul>
        <ul className="space-y-2">
          {rights.map((r) => (
            <li key={r}>
              <button
                type="button"
                dir="auto"
                disabled={matchedRights.has(r)}
                onClick={() => pickRight(r)}
                className={`min-h-12 w-full rounded-xl border-2 px-3 py-2 font-medium transition ${
                  matchedRights.has(r)
                    ? "border-emerald-400 bg-emerald-50 opacity-70 dark:bg-emerald-900/30"
                    : flash === r
                      ? "border-rose-500 bg-rose-50 dark:bg-rose-900/30"
                      : "border-line bg-surface hover:border-brand-300"
                }`}
              >
                {r}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {done && (
        <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-900 dark:bg-emerald-900/25 dark:text-emerald-100">
          {t("correct", lang)} {mistakes > 0 && `(${mistakes} ✗)`}
        </p>
      )}
    </div>
  );
}
