"use client";

import { useState } from "react";
import type { FillExercise } from "@/lib/content/types";
import { t } from "../lesson/strings";
import { useLessonLang } from "../lesson/LessonLang";
import { Feedback } from "./Feedback";

export function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.!?,]+$/g, "")
    .replace(/\s+/g, " ");
}

export function FillBlank({ ex, onAnswer }: { ex: FillExercise; onAnswer: (correct: boolean) => void }) {
  const { lang, arabicVisible } = useLessonLang();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [before, after] = ex.sentence.split("___");

  function check(v = value) {
    if (result !== null || !v.trim()) return;
    const ok = ex.answers.some((a) => normalize(a) === normalize(v));
    setResult(ok);
    onAnswer(ok);
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <p lang="en" dir="ltr" className="text-start text-lg font-semibold leading-[2.6rem]">
          {before}
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={result !== null}
            aria-label={t("typeHere", lang)}
            placeholder="…"
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            className={`mx-1 w-32 rounded-lg border-2 bg-surface px-2 py-1 text-center outline-none ${
              result === null ? "border-brand-300 focus:border-brand-600" : result ? "border-emerald-500" : "border-rose-500"
            }`}
          />
          {after}
        </p>
        {ex.translation && arabicVisible && (
          <p lang="ar" dir="rtl" className="mt-1 text-sm text-muted">
            {ex.translation}
          </p>
        )}
        {ex.bank && result === null && (
          <div className="mt-3 flex flex-wrap gap-2" dir="ltr">
            {ex.bank.map((w) => (
              <button key={w} type="button" lang="en" className="btn-ghost min-h-9 px-3" onClick={() => setValue(w)}>
                {w}
              </button>
            ))}
          </div>
        )}
        {result === null && (
          <button type="submit" className="btn-primary mt-4" disabled={!value.trim()}>
            {t("check", lang)}
          </button>
        )}
      </form>
      {result !== null && (
        <Feedback correct={result} answer={(before + ex.answers[0] + (after ?? "")).trim()} explanation={ex.explanation} />
      )}
    </div>
  );
}
