"use client";

import { useMemo, useState } from "react";
import type { OrderExercise } from "@/lib/content/types";
import { shuffle } from "@/lib/shuffle";
import { t } from "../lesson/strings";
import { useLessonLang } from "../lesson/LessonLang";
import { Feedback } from "./Feedback";
import { normalize } from "./FillBlank";

export function SentenceBuilder({ ex, onAnswer }: { ex: OrderExercise; onAnswer: (correct: boolean) => void }) {
  const { lang, arabicVisible } = useLessonLang();
  const words = useMemo(() => ex.sentence.split(" ").map((w, i) => ({ w, i })), [ex.sentence]);
  const bank = useMemo(() => shuffle(words, ex.id), [words, ex.id]);
  const [chosen, setChosen] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);

  const built = chosen.map((i) => words[i].w).join(" ");

  function check() {
    // Compare text (not indexes) so duplicate words in any order still count.
    const ok = normalize(built) === normalize(ex.sentence);
    setResult(ok);
    onAnswer(ok);
  }

  return (
    <div>
      {ex.translation && arabicVisible && (
        <p lang="ar" dir="rtl" className="mb-3 text-lg font-semibold">
          {ex.translation}
        </p>
      )}
      <p className="mb-2 text-sm text-muted">{t("tapWords", lang)}</p>
      <div
        dir="ltr"
        lang="en"
        className={`flex min-h-14 flex-wrap items-center gap-2 rounded-xl border-2 border-dashed p-2 ${
          result === null ? "border-line" : result ? "border-emerald-500" : "border-rose-500"
        }`}
      >
        {chosen.map((i) => (
          <button
            key={i}
            type="button"
            disabled={result !== null}
            onClick={() => setChosen((c) => c.filter((x) => x !== i))}
            className="rounded-lg bg-brand-600 px-3 py-1.5 font-semibold text-white"
          >
            {words[i].w}
          </button>
        ))}
      </div>
      <div dir="ltr" lang="en" className="mt-3 flex flex-wrap gap-2">
        {bank.map(({ w, i }) => (
          <button
            key={i}
            type="button"
            disabled={chosen.includes(i) || result !== null}
            onClick={() => setChosen((c) => [...c, i])}
            className="rounded-lg border-2 border-line bg-surface px-3 py-1.5 font-semibold transition hover:border-brand-400 disabled:opacity-30"
          >
            {w}
          </button>
        ))}
      </div>
      {result === null && (
        <div className="mt-4 flex gap-2">
          <button type="button" className="btn-primary" disabled={chosen.length !== words.length} onClick={check}>
            {t("check", lang)}
          </button>
          <button type="button" className="btn-ghost" onClick={() => setChosen([])} disabled={!chosen.length}>
            {t("reset", lang)}
          </button>
        </div>
      )}
      {result !== null && <Feedback correct={result} answer={ex.sentence} explanation={ex.explanation} />}
    </div>
  );
}
