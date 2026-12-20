"use client";

import Link from "next/link";
import type { LevelWithStatus } from "@/lib/content/server";
import { liveStreak, useHydrated, useProgress } from "@/lib/progress/store";
import { levelStats, localTitle, nextLesson } from "@/lib/levelStats";
import { dayKey, weekdayIndex } from "@/lib/dates";
import { isDue } from "@/lib/srs";
import { arrow, tr, useUiLang } from "@/lib/i18n";
import { IconCalendar, IconCards, IconCompass, IconFlame } from "../Icons";

export function Dashboard({ levels }: { levels: LevelWithStatus[] }) {
  const lang = useUiLang();
  const p = useProgress((s) => s);
  const hydrated = useHydrated();
  const level = levels.find((l) => l.id === p.currentLevel) ?? levels[0];
  const stats = levelStats(level, p);
  const next = nextLesson(level, p);
  // Date-dependent values are computed only on the client (the page itself is static).
  const today = hydrated ? level.weeklyPlan[weekdayIndex()] : null;
  const due = Object.values(p.cards).filter((c) => isDue(c)).length;
  const todayCount = hydrated ? (p.activity[dayKey()] ?? 0) : 0;
  const v = (x: React.ReactNode) => (hydrated ? x : "–");

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <h1 className="text-2xl font-extrabold">{tr(lang, "مرحبًا بك 👋", "Welcome back 👋")}</h1>

      {/* Continue */}
      <section className="card">
        <div className="flex items-center justify-between">
          <p className="eyebrow">
            {tr(lang, "مستواك الحالي", "Current level")} · <bdi lang="en">{level.cefr}</bdi>
          </p>
          <span className="text-sm text-muted" dir="ltr">
            {v(`${stats.completed}/${stats.total}`)}
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-soft">
          <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${stats.percent}%` }} />
        </div>
        {next ? (
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted">{stats.completed ? tr(lang, "تابع من حيث توقفت", "Continue where you left off") : tr(lang, "ابدأ أول درس", "Start your first lesson")}</p>
              <p className="mt-0.5 truncate text-lg font-bold">{localTitle(next.title, lang)}</p>
            </div>
            <Link href={`/levels/${level.id}/${next.slug}`} className="btn-primary">
              {stats.completed ? tr(lang, "تابع", "Continue") : tr(lang, "ابدأ", "Start")} {arrow(lang)}
            </Link>
          </div>
        ) : (
          <div className="mt-5 flex items-center justify-between gap-4">
            <p className="text-muted">{tr(lang, "لا توجد دروس جديدة متاحة الآن.", "No new lessons available right now.")}</p>
            <Link href={`/levels/${level.id}`} className="btn-ghost">
              {tr(lang, "عرض المستوى", "View level")}
            </Link>
          </div>
        )}
      </section>

      {/* Stats */}
      <section className="grid grid-cols-3 gap-3" aria-label={tr(lang, "إحصائيات", "Stats")}>
        <Stat icon={<IconFlame size={18} />} accent label={tr(lang, "أيام متتالية", "Day streak")} value={v(liveStreak(p))} />
        <Stat icon={<IconCards size={18} />} label={tr(lang, "للمراجعة", "Cards due")} value={v(due)} href="/review" />
        <Stat icon={<IconCalendar size={18} />} label={tr(lang, "نشاط اليوم", "Today")} value={v(`${Math.min(todayCount, p.settings.dailyGoal)}/${p.settings.dailyGoal}`)} />
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Today */}
        <section className="card">
          <div className="flex items-center justify-between">
            <h2 className="section-title">{tr(lang, "مهمة اليوم", "Today's task")}</h2>
            <Link href="/plan" className="text-sm font-semibold text-brand-600 dark:text-brand-300">
              {tr(lang, "الخطة", "Plan")}
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted">{today?.day ?? "…"}</p>
          <p className="mt-1 min-h-14 text-lg font-semibold leading-8">{today?.task ?? ""}</p>
        </section>

        {/* Levels */}
        <section className="card">
          <h2 className="section-title mb-3">{tr(lang, "المستويات", "Levels")}</h2>
          <ul className="space-y-1">
            {levels.map((l) => {
              const s = levelStats(l, p);
              return (
                <li key={l.id}>
                  <Link href={`/levels/${l.id}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-soft">
                    <span
                      className={`w-14 shrink-0 text-sm font-bold ${l.id === level.id ? "text-accent-500" : "text-brand-600 dark:text-brand-300"}`}
                      lang="en"
                    >
                      {l.cefr}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="h-1.5 overflow-hidden rounded-full bg-soft">
                        <div className="h-full rounded-full bg-brand-500" style={{ width: `${s.percent}%` }} />
                      </div>
                    </div>
                    <span className="w-12 text-end text-xs text-muted" dir="ltr">
                      {s.completed}/{s.total}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {hydrated && !p.placement && (
        <Link href="/placement" className="card flex items-center gap-4 hover:border-brand-300">
          <span className="grid size-10 place-items-center rounded-xl bg-accent-50 text-accent-500 dark:bg-accent-500/15">
            <IconCompass />
          </span>
          <span className="flex-1">
            <span className="block font-bold">{tr(lang, "لست متأكدًا من مستواك؟", "Not sure about your level?")}</span>
            <span className="block text-sm text-muted">{tr(lang, "خذ اختبار تحديد المستوى (10 دقائق).", "Take the 10-minute placement test.")}</span>
          </span>
          <span className="text-muted">{arrow(lang)}</span>
        </Link>
      )}
    </div>
  );
}

function Stat({ icon, label, value, href, accent }: { icon: React.ReactNode; label: string; value: React.ReactNode; href?: string; accent?: boolean }) {
  const body = (
    <>
      <span className={accent ? "text-accent-500" : "text-brand-500"}>{icon}</span>
      <p className="mt-2 text-2xl font-extrabold" dir="ltr">
        {value}
      </p>
      <p className="text-xs text-muted">{label}</p>
    </>
  );
  return href ? (
    <Link href={href} className="card block p-4 hover:border-brand-300">
      {body}
    </Link>
  ) : (
    <div className="card p-4">{body}</div>
  );
}
