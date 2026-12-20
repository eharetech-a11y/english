"use client";

import { useState } from "react";
import type { Exercise } from "@/lib/content/types";
import { inline } from "../Rich";
import { t } from "../lesson/strings";
import { useLessonLang } from "../lesson/LessonLang";
import { Mcq } from "./Mcq";
import { FillBlank } from "./FillBlank";
import { Matching } from "./Matching";
import { SentenceBuilder } from "./SentenceBuilder";

export function ExerciseView({ ex, onAnswer }: { ex: Exercise; onAnswer: (ok: boolean) => void }) {
  switch (ex.type) {
    case "mcq":
      return <Mcq ex={ex} onAnswer={onAnswer} />;
    case "fill":
      return <FillBlank ex={ex} onAnswer={onAnswer} />;
    case "match":
      return <Matching ex={ex} onAnswer={onAnswer} />;
    case "order":
      return <SentenceBuilder ex={ex} onAnswer={onAnswer} />;
  }
}

/** Runs exercises one at a time with a progress bar, then reports the score (0..1). */
export function ExerciseSet({
  items,
  onFinish,
  renderResult,
}: {
  items: Exercise[];
  onFinish?: (score: number) => void;
  renderResult?: (score: number, restart: () => void) => React.ReactNode;
}) {
  const { lang } = useLessonLang();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(boolean | undefined)[]>([]);
  const [finished, setFinished] = useState(false);
  const [round, setRound] = useState(0);

  const current = items[index];
  const answered = answers[index] !== undefined;
  const correct = answers.filter(Boolean).length;
  const score = items.length ? correct / items.length : 0;

  function next() {
    if (index + 1 < items.length) setIndex(index + 1);
    else {
      setFinished(true);
      onFinish?.(score);
    }
  }

  function restart() {
    setIndex(0);
    setAnswers([]);
    setFinished(false);
    setRound((r) => r + 1);
  }

  if (finished) {
    return (
      <div className="text-center">
        <p className="text-sm text-muted">{t("result", lang)}</p>
        <p className="my-2 text-5xl font-extrabold" dir="ltr">
          {Math.round(score * 100)}%
        </p>
        <p className="text-muted" dir="ltr">
          {correct} / {items.length}
        </p>
        {renderResult ? (
          renderResult(score, restart)
        ) : (
          <button className="btn-ghost mt-4" onClick={restart}>
            {t("retry", lang)}
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-canvas">
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${((index + (answered ? 1 : 0)) / items.length) * 100}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-muted">
          {t("question", lang)} {index + 1} {t("of", lang)} {items.length}
        </span>
      </div>
      <p className="mb-3 text-sm font-semibold text-brand-700 dark:text-brand-300">{inline(current.prompt)}</p>
      <ExerciseView
        key={`${round}-${current.id}`}
        ex={current}
        onAnswer={(ok) =>
          setAnswers((a) => {
            const copy = [...a];
            copy[index] = ok;
            return copy;
          })
        }
      />
      {answered && (
        <div className="mt-4 flex justify-end">
          <button className="btn-primary" onClick={next} autoFocus>
            {index + 1 < items.length ? t("next", lang) : t("finish", lang)} {lang === "ar" ? "←" : "→"}
          </button>
        </div>
      )}
    </div>
  );
}
