"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { liveStreak, useHydrated, useProgress } from "@/lib/progress/store";
import { tr, useUiLang, type Lang } from "@/lib/i18n";
import { ThemeToggle } from "./ThemeToggle";
import { IconCalendar, IconCards, IconChart, IconFlame, IconHome, IconLayers } from "./Icons";

function links(lang: Lang) {
  return [
    { href: "/", label: tr(lang, "الرئيسية", "Home"), Icon: IconHome },
    { href: "/levels", label: tr(lang, "المستويات", "Levels"), Icon: IconLayers },
    { href: "/review", label: tr(lang, "المراجعة", "Review"), Icon: IconCards },
    { href: "/plan", label: tr(lang, "الخطة", "Plan"), Icon: IconCalendar },
    { href: "/progress", label: tr(lang, "التقدّم", "Progress"), Icon: IconChart },
  ];
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function Header() {
  const pathname = usePathname();
  const lang = useUiLang();
  const streak = useProgress(liveStreak);
  const hydrated = useHydrated();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold" lang="en">
          <span className="grid size-8 place-items-center rounded-lg bg-brand-500 text-white">E</span>
          <span className="hidden sm:inline">English Path</span>
        </Link>
        <nav className="ms-6 hidden gap-1 md:flex" aria-label={tr(lang, "التنقل الرئيسي", "Main navigation")}>
          {links(lang).map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(pathname, l.href) ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(pathname, l.href) ? "bg-surface text-brand-600 shadow-sm dark:text-brand-300" : "text-muted hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <Link
            href="/progress"
            className="flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-accent-500 hover:bg-soft"
            aria-label={tr(lang, `سلسلة الأيام: ${streak}`, `Streak: ${streak} days`)}
          >
            <IconFlame size={18} />
            <span className="text-ink">{hydrated ? streak : "–"}</span>
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const lang = useUiLang();
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur md:hidden" aria-label={tr(lang, "التنقل", "Navigation")}>
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {links(lang).map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 pt-2 pb-1 text-[11px] font-medium ${active ? "text-brand-500" : "text-muted"}`}
              >
                <Icon size={22} strokeWidth={active ? 2.2 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
