"use client";

import Link from "next/link";
import type { LevelWithStatus } from "@/lib/content/server";
import { liveStreak, useHydrated, useProgress } from "@/lib/progress/store";
import { levelStats, nextLesson } from "@/lib/levelStats";
import { dayKey, lastNDays, weekdayIndex } from "@/lib/dates";
import { isDue } from "@/lib/srs";

export function Dashboard({ levels }: { levels: LevelWithStatus[] }) {
  const p = useProgress((s) => s);
  const hydrated = useHydrated();
  const level = levels.find((l) => l.id === p.currentLevel) ?? levels[0];
  const stats = levelStats(level, p);
  const next = nextLesson(level, p);
  // Date-dependent values are computed only on the client (the page itself is static).
  const today = level.weeklyPlan[hydrated ? weekdayIndex() : 0];
  const due = Object.values(p.cards).filter((c) => isDue(c)).length;
  const streak = liveStreak(p);
  const todayCount = hydrated ? (p.activity[dayKey()] ?? 0) : 0;
  const week = hydrated ? lastNDays(7) : [];

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-5">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-bl from-brand-600 to-brand-800 p-5 text-white shadow-lg sm:p-7">
        <p className="text-sm opacity-80">مرحبًا بك 👋</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">رحلتك من الصفر حتى B2</h1>
        <p className="mt-2 max-w-xl leading-7 opacity-90">
          ساعة يوميًا أفضل من سبع ساعات مرة في الأسبوع. تعلّم المهارات الأربع معًا، وراجع باستمرار، وتكلّم من الأسبوع الأول.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {next ? (
            <Link href={`/levels/${level.id}/${next.slug}`} className="btn bg-white text-brand-700 hover:bg-brand-50">
              {stats.completed ? "تابع" : "ابدأ"}: {next.title.ar} ←
            </Link>
          ) : (
            <Link href={`/levels/${level.id}`} className="btn bg-white text-brand-700 hover:bg-brand-50">
              تصفّح المستوى {level.cefr} ←
            </Link>
          )}
          {!p.placement && hydrated && (
            <Link href="/placement" className="btn border border-white/40 text-white hover:bg-white/10">
              🧭 اختبار تحديد المستوى
            </Link>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="إحصائيات">
        <Stat icon="🔥" label="أيام متتالية" value={hydrated ? streak : "–"} sub={`أطول سلسلة: ${p.streak.longest}`} />
        <Stat icon="🃏" label="بطاقات للمراجعة" value={hydrated ? due : "–"} sub={`${Object.keys(p.cards).length} بطاقة`} href="/review" />
        <Stat icon="✅" label={`دروس ${level.cefr}`} value={hydrated ? `${stats.completed}/${stats.total}` : "–"} sub={`${stats.percent}%`} />
        <Stat icon="🎯" label="نشاط اليوم" value={hydrated ? `${Math.min(todayCount, p.settings.dailyGoal)}/${p.settings.dailyGoal}` : "–"} sub="هدف يومي" />
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Today */}
        <section className="card">
          <div className="flex items-center justify-between">
            <h2 className="section-title">📅 مهمة اليوم</h2>
            <Link href="/plan" className="text-sm font-semibold text-brand-600 dark:text-brand-300">
              الخطة الأسبوعية
            </Link>
          </div>
          <p className="mt-3 text-sm text-muted">{hydrated ? today.dayAr : "…"}</p>
          <p className="mt-1 min-h-16 text-lg font-semibold leading-8">{hydrated ? today.task : ""}</p>
          <div className="mt-4 rounded-xl bg-canvas p-3 text-sm leading-7">
            <p className="mb-1 font-bold">⏱️ الروتين اليومي (60–90 دقيقة)</p>
            <ul className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <li>15 د — المفردات والبطاقات</li>
              <li>15 د — القواعد وتمارينها</li>
              <li>20 د — الاستماع + 10 د ظل</li>
              <li>15 د — المحادثة والتسجيل</li>
              <li>10 د — قراءة أو كتابة</li>
            </ul>
          </div>
          <div className="mt-4 flex h-16 items-end justify-between gap-1" aria-label="نشاط آخر 7 أيام">
            {week.map((d) => {
              const n = p.activity[d] ?? 0;
              return (
                <div key={d} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={`w-full rounded-md ${n ? "bg-brand-500" : "bg-canvas"}`}
                    style={{ height: `${Math.max(8, Math.min(48, n * 4))}px` }}
                    title={`${d}: ${n}`}
                  />
                  <span className="text-[10px] text-muted">{d.slice(8)}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Levels */}
        <section className="card">
          <h2 className="section-title mb-3">📚 المستويات</h2>
          <ul className="space-y-3">
            {levels.map((l) => {
              const s = levelStats(l, p);
              return (
                <li key={l.id}>
                  <Link href={`/levels/${l.id}`} className="block rounded-xl p-2 hover:bg-canvas">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold">
                        <bdi lang="en">{l.cefr}</bdi> · {l.title.ar}
                      </span>
                      <span className="text-muted" dir="ltr">
                        {s.completed}/{s.total}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-canvas">
                      <div className="h-full rounded-full" style={{ width: `${s.percent}%`, background: l.color }} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, sub, href }: { icon: string; label: string; value: React.ReactNode; sub?: string; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-muted">
        <span aria-hidden>{icon}</span> {label}
      </p>
      <p className="mt-1 text-2xl font-extrabold" dir="ltr">
        {value}
      </p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="card block hover:border-brand-300">
      {body}
    </Link>
  ) : (
    <div className="card">{body}</div>
  );
}
