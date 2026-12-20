"use client";

import { createContext, useContext } from "react";
import { usePathname } from "next/navigation";
import { useProgress } from "@/lib/progress/store";
import { levelFromPath, levelLang, type Lang } from "./lang";

export * from "./lang";

/** Language of the current page (see rule above). */
export function useUiLang(): Lang {
  const pathname = usePathname() ?? "/";
  const current = useProgress((p) => p.currentLevel);
  return levelLang(levelFromPath(pathname) ?? current);
}

/** Inside a lesson, the lesson's language wins over the page language. */
export const LangOverride = createContext<Lang | null>(null);

export function useLang(): Lang {
  const override = useContext(LangOverride);
  const ui = useUiLang();
  return override ?? ui;
}

