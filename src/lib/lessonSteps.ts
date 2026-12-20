/** The steps of every lesson, in order. Shared by the lesson player and progress views. */
export const LESSON_STEPS = [
  { id: "grammar", ar: "القواعد", en: "Grammar" },
  { id: "vocab", ar: "المفردات", en: "Vocabulary" },
  { id: "listen", ar: "الاستماع", en: "Listening" },
  { id: "shadow", ar: "تمرين الظل", en: "Shadowing" },
  { id: "speak", ar: "المحادثة", en: "Speaking" },
  { id: "write", ar: "الكتابة", en: "Writing" },
  { id: "review", ar: "المراجعة", en: "Review" },
] as const;

export type LessonStepId = (typeof LESSON_STEPS)[number]["id"];

/** Step ids from the older 9-step flow, mapped to the current step. */
export const LEGACY_STEP: Record<string, LessonStepId> = {
  explain: "grammar",
  read: "listen",
  practice: "review",
  test: "review",
  summary: "review",
};

/** Number of current steps a learner has finished (old saved ids count toward their new step). */
export function stepsDone(saved: string[] = []): number {
  const ids = new Set<string>(saved.map((s) => (s in LEGACY_STEP && s !== "practice" && s !== "summary" ? LEGACY_STEP[s] : s)));
  return LESSON_STEPS.filter((s) => ids.has(s.id)).length;
}
