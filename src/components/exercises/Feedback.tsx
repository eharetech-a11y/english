"use client";

import { inline } from "../Rich";
import { t } from "../lesson/strings";
import { useLessonLang } from "../lesson/LessonLang";

export function Feedback({ correct, answer, explanation }: { correct: boolean; answer?: string; explanation?: string }) {
  const { lang } = useLessonLang();
  return (
    <div
      role="status"
      className={`mt-4 rounded-xl p-3 text-sm leading-7 ${
        correct
          ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-900/25 dark:text-emerald-100"
          : "bg-rose-50 text-rose-900 dark:bg-rose-900/25 dark:text-rose-100"
      }`}
    >
      <p className="font-bold">{correct ? t("correct", lang) : t("wrong", lang)}</p>
      {!correct && answer && (
        <p>
          {t("answerIs", lang)}{" "}
          <bdi lang="en" dir="ltr" className="font-semibold">
            {answer}
          </bdi>
        </p>
      )}
      {explanation && <p className="mt-1">{inline(explanation)}</p>}
    </div>
  );
}
