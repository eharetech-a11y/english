import type { Progress } from "./store";

/**
 * Merges two progress documents (local + remote) without losing work done on either device.
 * Lessons: union of steps, best scores. Cards: the most recently reviewed copy wins.
 * Streak/activity: the higher value wins. Settings: the newer document wins.
 */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const newer = a.updatedAt >= b.updatedAt ? a : b;

  const lessons = { ...a.lessons };
  for (const [key, lb] of Object.entries(b.lessons)) {
    const la = lessons[key];
    if (!la) {
      lessons[key] = lb;
      continue;
    }
    lessons[key] = {
      steps: Array.from(new Set([...la.steps, ...lb.steps])),
      practiceScore: max(la.practiceScore, lb.practiceScore),
      testScore: max(la.testScore, lb.testScore),
      completedAt: [la.completedAt, lb.completedAt].filter(Boolean).sort()[0],
    };
  }

  const cards = { ...a.cards };
  for (const [id, cb] of Object.entries(b.cards)) {
    const ca = cards[id];
    if (!ca || (cb.reviewedAt ?? 0) > (ca.reviewedAt ?? 0)) cards[id] = cb;
  }

  const activity = { ...a.activity };
  for (const [day, n] of Object.entries(b.activity)) activity[day] = Math.max(activity[day] ?? 0, n);

  const plan = { ...a.plan };
  for (const [k, days] of Object.entries(b.plan)) {
    plan[k] = (plan[k] ?? Array(7).fill(false)).map((v, i) => v || !!days[i]);
  }

  const streak =
    (a.streak.lastDay ?? "") > (b.streak.lastDay ?? "") ||
    ((a.streak.lastDay ?? "") === (b.streak.lastDay ?? "") && a.streak.current >= b.streak.current)
      ? { ...a.streak }
      : { ...b.streak };
  streak.longest = Math.max(a.streak.longest, b.streak.longest);

  return {
    ...newer,
    lessons,
    cards,
    activity,
    plan,
    streak,
    checks: { ...a.checks, ...b.checks, ...newer.checks },
    updatedAt: Math.max(a.updatedAt, b.updatedAt),
  };
}

function max(x?: number, y?: number) {
  if (x === undefined) return y;
  if (y === undefined) return x;
  return Math.max(x, y);
}
