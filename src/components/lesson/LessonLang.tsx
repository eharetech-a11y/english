"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ExplanationLang } from "@/lib/content/types";
import { updateSettings, useProgress } from "@/lib/progress/store";
import { Rich } from "../Rich";

interface Ctx {
  lang: ExplanationLang;
  /** Arabic translations are always shown in Arabic-explained lessons; optional in B1/B2. */
  arabicVisible: boolean;
}

const LessonLangContext = createContext<Ctx>({ lang: "ar", arabicVisible: true });

export function LessonLangProvider({ lang, children }: { lang: ExplanationLang; children: ReactNode }) {
  const hints = useProgress((p) => p.settings.arHints);
  return (
    <LessonLangContext.Provider value={{ lang, arabicVisible: lang === "ar" || hints }}>
      <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
        {children}
      </div>
    </LessonLangContext.Provider>
  );
}

export function useLessonLang() {
  return useContext(LessonLangContext);
}

/** Toggle for Arabic hints in English-explained (B1/B2) lessons. */
export function ArabicHintToggle() {
  const on = useProgress((p) => p.settings.arHints);
  return (
    <label className="chip cursor-pointer select-none gap-2 py-1.5 text-sm">
      <input
        type="checkbox"
        className="size-4 accent-brand-600"
        checked={on}
        onChange={(e) => updateSettings({ arHints: e.target.checked })}
      />
      <span lang="ar" dir="rtl">
        تلميحات بالعربية
      </span>
    </label>
  );
}

/** An Arabic hint box, shown only when hints are on in an English-explained lesson. */
export function ArabicHint({ text }: { text?: string }) {
  const { lang, arabicVisible } = useLessonLang();
  if (!text || lang === "ar" || !arabicVisible) return null;
  return (
    <div lang="ar" dir="rtl" className="mt-2 rounded-xl border-s-4 border-amber-400 bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-900/20 dark:text-amber-100">
      <span className="font-bold">💡 تلميح: </span>
      <Rich text={text} className="inline" />
    </div>
  );
}
