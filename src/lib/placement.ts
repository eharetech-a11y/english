import type { LevelId } from "@/lib/content/types";

export interface PlacementQuestion {
  id: string;
  level: LevelId;
  skill: "grammar" | "vocabulary" | "reading" | "listening";
  question: string;
  /** If set, the question is read aloud (listening). */
  audioText?: string;
  options: string[];
  answer: number;
}

/**
 * A learner "passes" a level when they score at least 70% on its questions
 * (the roadmap's move-up threshold). The placement is the first level not passed.
 */
export function scorePlacement(
  questions: PlacementQuestion[],
  answers: Record<string, number>,
): { level: LevelId; byLevel: Record<LevelId, { correct: number; total: number }> } {
  const order: LevelId[] = ["a0-a1", "a2", "b1", "b2"];
  const byLevel = Object.fromEntries(order.map((l) => [l, { correct: 0, total: 0 }])) as Record<
    LevelId,
    { correct: number; total: number }
  >;
  for (const q of questions) {
    byLevel[q.level].total += 1;
    if (answers[q.id] === q.answer) byLevel[q.level].correct += 1;
  }
  let level: LevelId = "b2";
  for (const l of order) {
    const { correct, total } = byLevel[l];
    if (total === 0 || correct / total < 0.7) {
      level = l;
      break;
    }
  }
  return { level, byLevel };
}
