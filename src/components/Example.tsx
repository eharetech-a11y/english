"use client";

import type { Example as Ex } from "@/lib/content/types";
import { SpeakButton } from "./SpeakButton";
import { inline } from "./Rich";
import { useLessonLang } from "./lesson/LessonLang";

/** One English sentence with audio (+ Arabic translation in A0–A1 lessons only). */
export function ExampleRow({ ex }: { ex: Ex }) {
  const { arabicVisible } = useLessonLang();
  return (
    <div className="flex items-start gap-3 rounded-xl bg-soft px-3 py-2.5">
      <SpeakButton text={ex.en} audio={ex.audio} size="sm" />
      <div className="min-w-0 flex-1">
        <p lang="en" dir="ltr" className="text-start font-semibold leading-7">
          {ex.en}
        </p>
        {arabicVisible && ex.ar && (
          <p lang="ar" dir="rtl" className="text-sm leading-7 text-muted">
            {ex.ar}
          </p>
        )}
        {ex.note && <p className="mt-0.5 text-sm leading-6 text-brand-600 dark:text-brand-300">{inline(ex.note)}</p>}
      </div>
    </div>
  );
}
