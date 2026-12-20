import type { LevelWithStatus } from "@/lib/content/server";
import type { Progress } from "@/lib/progress/store";

/** Pure helpers shared by client components (no server imports at runtime). */

export function levelLessons(level: LevelWithStatus) {
  return level.units.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u.id })));
}

export function levelStats(level: LevelWithStatus, p: Progress) {
  const all = levelLessons(level);
  const available = all.filter((l) => l.available);
  const completed = all.filter((l) => p.lessons[`${level.id}/${l.slug}`]?.completedAt);
  return {
    total: all.length,
    available: available.length,
    completed: completed.length,
    percent: all.length ? Math.round((completed.length / all.length) * 100) : 0,
  };
}

/** The first available lesson not yet completed (where "Continue" should go). */
export function nextLesson(level: LevelWithStatus, p: Progress) {
  return levelLessons(level).find((l) => l.available && !p.lessons[`${level.id}/${l.slug}`]?.completedAt) ?? null;
}
