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
          ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
          : "bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-100"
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
