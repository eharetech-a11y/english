import type { LevelId } from "@/lib/content/types";

/**
 * Language rule: Arabic is used only for A0–A1. A2, B1 and B2 are English only.
 *  - Level pages and lessons use their own level's language.
 *  - Shared pages (home, review, plan, progress, placement) follow the learner's current level.
 */
export type Lang = "ar" | "en";

export function levelLang(level: string | undefined | null): Lang {
  return !level || level === "a0-a1" ? "ar" : "en";
}

export function dirOf(lang: Lang): "rtl" | "ltr" {
  return lang === "ar" ? "rtl" : "ltr";
}

/** Level id from a path like /levels/b1/..., or null for shared pages. */
export function levelFromPath(pathname: string): LevelId | null {
  const m = pathname.match(/^\/levels\/(a0-a1|a2|b1|b2)(\/|$)/);
  return (m?.[1] as LevelId) ?? null;
}

/** Pick a string for the current language: tr(lang, "عربي", "English"). */
export function tr(lang: Lang, ar: string, en: string): string {
  return lang === "ar" ? ar : en;
}

/** Arrows that point "forward" in the reading direction. */
export const arrow = (lang: Lang) => (lang === "ar" ? "←" : "→");
export const arrowBack = (lang: Lang) => (lang === "ar" ? "→" : "←");

/**
 * Inline script for <head>: decides the page language before first paint.
 * Shared pages are prerendered in Arabic; if the learner's level is A2+ we switch
 * html to LTR/English and hide content until React renders the English version.
 */
export const langScript = `(function(){try{var p=location.pathname,m=p.match(/^\\/levels\\/(a0-a1|a2|b1|b2)(\\/|$)/),l;if(m){l=m[1]}else{var s=JSON.parse(localStorage.getItem('english-path:progress')||'{}');l=s.currentLevel||'a0-a1';if(l!=='a0-a1')document.documentElement.classList.add('ui-pending')}var en=l!=='a0-a1';document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl'}catch(e){}})()`;
