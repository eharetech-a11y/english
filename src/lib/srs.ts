/**
 * Spaced repetition, a compact SM-2 variant (the algorithm behind Anki).
 * Grades: 0 = again, 3 = hard, 4 = good, 5 = easy.
 */

export type Grade = 0 | 3 | 4 | 5;

export interface Card {
  id: string; // "<level>/<lesson>/<word>"
  word: string;
  /** Arabic meaning (A0–A1) or English definition (A2–B2). */
  meaning: string;
  /** @deprecated older cards stored the meaning here */
  ar?: string;
  ipa?: string;
  emoji?: string;
  example: { en: string; ar?: string };
  level: string;
  lesson: string;
  due: number; // epoch ms
  interval: number; // days
  ease: number;
  reps: number;
  lapses: number;
  reviewedAt?: number;
}

const DAY = 86_400_000;

export function newCard(init: Omit<Card, "due" | "interval" | "ease" | "reps" | "lapses">): Card {
  return { ...init, due: Date.now(), interval: 0, ease: 2.5, reps: 0, lapses: 0 };
}

export function review(card: Card, grade: Grade, now = Date.now()): Card {
  let { interval, ease, reps, lapses } = card;

  if (grade === 0) {
    reps = 0;
    lapses += 1;
    interval = 0;
    ease = Math.max(1.3, ease - 0.2);
    // Show again in 10 minutes in the same session.
    return { ...card, interval, ease, reps, lapses, due: now + 10 * 60_000, reviewedAt: now };
  }

  reps += 1;
  if (reps === 1) interval = grade === 5 ? 3 : 1;
  else if (reps === 2) interval = grade === 3 ? 3 : 6;
  else interval = Math.round(interval * ease * (grade === 3 ? 0.8 : grade === 5 ? 1.3 : 1));

  ease = Math.max(1.3, ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
  return { ...card, interval, ease, reps, lapses, due: now + interval * DAY, reviewedAt: now };
}

export function isDue(card: Card, now = Date.now()) {
  return card.due <= now;
}

/** Human-readable preview of the next interval for a grade (shown on the buttons). */
export function previewInterval(card: Card, grade: Grade, lang: "ar" | "en"): string {
  const next = review(card, grade, 0);
  if (grade === 0) return lang === "ar" ? "10 د" : "10 min";
  if (lang === "en") return next.interval === 1 ? "1 day" : `${next.interval} days`;
  return next.interval === 1 ? "يوم" : `${next.interval} يوم`;
}
