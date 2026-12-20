"use client";

import type { ReactNode } from "react";
import type { ExplanationLang } from "@/lib/content/types";
import { LangOverride, dirOf, useLang } from "@/lib/i18n";

/** Sets the language/direction for everything inside a lesson (Arabic only for A0–A1). */
export function LessonLangProvider({ lang, children }: { lang: ExplanationLang; children: ReactNode }) {
  return (
    <LangOverride.Provider value={lang}>
      <div lang={lang} dir={dirOf(lang)}>
        {children}
      </div>
    </LangOverride.Provider>
  );
}

/** `arabicVisible` is true only in Arabic-explained (A0–A1) lessons. */
export function useLessonLang() {
  const lang = useLang();
  return { lang, arabicVisible: lang === "ar" };
}
