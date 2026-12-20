import type { ExplanationLang } from "@/lib/content/types";

/** UI strings inside a lesson follow the lesson's explanation language. */
const STRINGS = {
  check: { ar: "تحقّق", en: "Check" },
  next: { ar: "التالي", en: "Next" },
  prev: { ar: "السابق", en: "Back" },
  retry: { ar: "أعد المحاولة", en: "Try again" },
  correct: { ar: "إجابة صحيحة! 👏", en: "Correct! 👏" },
  wrong: { ar: "ليست صحيحة.", en: "Not quite." },
  answerIs: { ar: "الإجابة الصحيحة:", en: "Correct answer:" },
  typeHere: { ar: "اكتب الكلمة هنا", en: "Type your answer" },
  tapWords: { ar: "اضغط على الكلمات بالترتيب الصحيح", en: "Tap the words in the right order" },
  reset: { ar: "مسح", en: "Clear" },
  result: { ar: "النتيجة", en: "Score" },
  finish: { ar: "إنهاء", en: "Finish" },
  passed: { ar: "أحسنت! لقد اجتزت الاختبار وأكملت الدرس 🎉", en: "Well done! You passed and completed the lesson 🎉" },
  failed: { ar: "تحتاج 70% على الأقل. راجع الدرس ثم حاول مرة أخرى.", en: "You need at least 70%. Review the lesson and try again." },
  practiceDone: { ar: "انتهى التدريب", en: "Practice finished" },
  question: { ar: "سؤال", en: "Question" },
  of: { ar: "من", en: "of" },
  listen: { ar: "استمع", en: "Listen" },
  matchHint: { ar: "اختر كلمة من اليمين ثم معناها من اليسار", en: "Pick an item on the left, then its match on the right" },
} as const;

export type StringKey = keyof typeof STRINGS;

export function t(key: StringKey, lang: ExplanationLang): string {
  return STRINGS[key][lang];
}
