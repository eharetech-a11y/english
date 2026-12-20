"use client";

import { useEffect } from "react";
import { dirOf, useUiLang } from "@/lib/i18n";
import { useHydrated } from "@/lib/progress/store";

/** Keeps <html lang/dir> in sync with the page language and reveals content once it's correct. */
export function UiLangSync() {
  const lang = useUiLang();
  const hydrated = useHydrated();
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = dirOf(lang);
    if (hydrated) html.classList.remove("ui-pending");
  }, [lang, hydrated]);
  return null;
}
