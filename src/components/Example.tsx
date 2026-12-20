"use client";

import type { Example as Ex } from "@/lib/content/types";
import { SpeakButton } from "./SpeakButton";
import { inline } from "./Rich";
import { useLessonLang } from "./lesson/LessonLang";

/** One English sentence with audio and its Arabic translation. */
export function ExampleRow({ ex, showArabic = true }: { ex: Ex; showArabic?: boolean }) {
  const { arabicVisible } = useLessonLang();
  const showAr = showArabic && arabicVisible;
  return (
    <div className="flex items-start gap-3 rounded-xl bg-canvas/70 p-3">
      <SpeakButton text={ex.en} audio={ex.audio} size="sm" />
      <div className="min-w-0 flex-1">
        <p lang="en" dir="ltr" className="text-start font-semibold leading-7 [unicode-bidi:plaintext]">
          {ex.en}
        </p>
        {showAr && (
          <p lang="ar" dir="rtl" className="text-sm leading-7 text-muted">
            {ex.ar}
          </p>
        )}
        {ex.note && <p className="mt-1 text-xs leading-6 text-brand-700 dark:text-brand-300">{inline(ex.note)}</p>}
      </div>
    </div>
  );
}
