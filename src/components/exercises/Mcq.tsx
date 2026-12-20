"use client";

import { useState } from "react";
import type { McqExercise } from "@/lib/content/types";
import { SpeakButton } from "../SpeakButton";
import { inline } from "../Rich";
import { Feedback } from "./Feedback";

export function Mcq({ ex, onAnswer }: { ex: McqExercise; onAnswer: (correct: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;

  function pick(i: number) {
    if (done) return;
    setPicked(i);
    onAnswer(i === ex.answer);
  }

  return (
    <div>
      <div className="flex items-start gap-3">
        {ex.audioText && <SpeakButton text={ex.audioText} />}
        <p className="text-lg font-semibold leading-8">{inline(ex.question)}</p>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {ex.options.map((o, i) => {
          const state = !done ? "" : i === ex.answer ? "correct" : i === picked ? "wrong" : "dim";
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              disabled={done}
              className={`min-h-12 rounded-xl border-2 px-4 py-2 text-start font-medium transition [unicode-bidi:plaintext] ${
                state === "correct"
                  ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30"
                  : state === "wrong"
                    ? "border-rose-500 bg-rose-50 dark:bg-rose-900/30"
                    : state === "dim"
                      ? "border-line opacity-60"
                      : "border-line bg-surface hover:border-brand-400"
              }`}
            >
              {inline(o)}
            </button>
          );
        })}
      </div>
      {done && <Feedback correct={picked === ex.answer} answer={ex.options[ex.answer]} explanation={ex.explanation} />}
    </div>
  );
}
