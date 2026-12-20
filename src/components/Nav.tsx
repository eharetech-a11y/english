"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { liveStreak, useHydrated, useProgress } from "@/lib/progress/store";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/", label: "الرئيسية", icon: "🏠" },
  { href: "/levels", label: "المستويات", icon: "📚" },
  { href: "/review", label: "المراجعة", icon: "🃏" },
  { href: "/plan", label: "الخطة", icon: "🗓️" },
  { href: "/progress", label: "تقدّمي", icon: "📈" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function Header() {
  const pathname = usePathname();
  const streak = useProgress(liveStreak);
  const hydrated = useHydrated();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="grid size-8 place-items-center rounded-lg bg-brand-600 text-white" lang="en">
            E
          </span>
          <span lang="en" className="hidden sm:inline">
            English Path
          </span>
        </Link>
        <nav className="ms-4 hidden gap-1 md:flex" aria-label="التنقل الرئيسي">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${
                isActive(pathname, l.href) ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200" : "text-muted hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <Link
            href="/progress"
            className="chip h-10 px-3 text-sm"
            title="سلسلة الأيام المتتالية"
            aria-label={`سلسلة الأيام: ${hydrated ? streak : 0}`}
          >
            <span aria-hidden>🔥</span>
            <span className="font-bold text-ink">{hydrated ? streak : "–"}</span>
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur md:hidden"
      aria-label="التنقل السفلي"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {LINKS.map((l) => {
          const active = isActive(pathname, l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                  active ? "text-brand-600 dark:text-brand-300" : "text-muted"
                }`}
              >
                <span className="text-xl leading-none" aria-hidden>
                  {l.icon}
                </span>
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
