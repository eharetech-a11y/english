/**
 * Content model for lessons. Lessons live in /content/levels/<level>/lessons/<slug>.json
 * and are validated by `npm run validate:content`.
 *
 * Language rule: A0–A1 content is explained in Arabic; A2, B1 and B2 content is English only
 * (no Arabic fields at all — the validator enforces this).
 *
 * Text fields support light inline markup (see components/Rich.tsx):
 *   **bold**   ->  <strong>
 *   `english`  ->  an English (LTR) chip inside Arabic text, with a speak button when tapped
 */

export type LevelId = "a0-a1" | "a2" | "b1" | "b2";
export type ExplanationLang = "ar" | "en";
export type Skill =
  | "grammar"
  | "vocabulary"
  | "listening"
  | "speaking"
  | "reading"
  | "writing"
  | "shadowing";

/** An English sentence. `ar` (Arabic translation) is used only in A0–A1 lessons. */
export interface Example {
  en: string;
  ar?: string;
  /** Optional explanation of the example (in the lesson's explanation language). */
  note?: string;
  /** Optional pre-recorded audio file under /public/audio. Falls back to text-to-speech. */
  audio?: string;
}

export interface GrammarStep {
  title: string;
  body: string;
  examples?: Example[];
  /** Optional table, e.g. conjugations. First row is the header. */
  table?: string[][];
  tip?: string;
}

export interface PronunciationNote {
  title: string;
  /** IPA or simple respelling, e.g. /θ/ */
  sound?: string;
  body: string;
  examples: Example[];
}

export interface CommonMistake {
  wrong: string;
  right: string;
  why: string;
}

export interface VocabItem {
  word: string;
  ipa?: string;
  /** Arabic meaning (A0–A1 only). */
  ar?: string;
  /** English definition (A2–B2). */
  definition?: string;
  pos?: "noun" | "verb" | "adj" | "adv" | "phrase" | "pron" | "prep" | "num" | "det" | "interj";
  example: Example;
  /** Emoji used as a lightweight, offline-friendly picture. */
  emoji?: string;
  /** Optional real image under /public/images (takes priority over emoji). */
  image?: string;
  audio?: string;
}

export interface DialogueLine {
  speaker: string;
  en: string;
  ar?: string;
  audio?: string;
}

/* ----------------------------- Exercises ----------------------------- */

interface ExerciseBase {
  id: string;
  /** Instruction shown above the exercise. */
  prompt: string;
  /** Shown after answering. */
  explanation?: string;
}

export interface McqExercise extends ExerciseBase {
  type: "mcq";
  question: string;
  /** Plays the question with TTS (listening questions). */
  audioText?: string;
  options: string[];
  answer: number;
}

export interface FillExercise extends ExerciseBase {
  type: "fill";
  /** Use ___ for the blank. */
  sentence: string;
  /** Accepted answers, case-insensitive. */
  answers: string[];
  /** Optional word bank. */
  bank?: string[];
  translation?: string;
}

export interface MatchExercise extends ExerciseBase {
  type: "match";
  pairs: { left: string; right: string }[];
}

export interface OrderExercise extends ExerciseBase {
  type: "order";
  /** The correct sentence. Words are shuffled for the learner. */
  sentence: string;
  translation?: string;
}

export type Exercise = McqExercise | FillExercise | MatchExercise | OrderExercise;

/* ------------------------------ Lesson ------------------------------ */

export interface Lesson {
  slug: string;
  level: LevelId;
  unit: string;
  order: number;
  title: { en: string; ar?: string };
  description: string;
  explanationLang: ExplanationLang;
  minutes: number;
  skills: Skill[];
  objectives: string[];

  grammar: { intro: string; steps: GrammarStep[] };
  pronunciation: PronunciationNote[];
  mistakes: CommonMistake[];
  vocabulary: VocabItem[];

  listening: {
    title: string;
    intro: string;
    lines: DialogueLine[];
    questions: McqExercise[];
  };
  reading: {
    title: string;
    intro: string;
    paragraphs: Example[];
    questions: McqExercise[];
  };
  speaking: {
    intro: string;
    /** Questions to answer out loud with a model answer. */
    prompts: { question: Example; model: Example }[];
    /** Survival phrases to memorise. */
    phrases: Example[];
  };
  shadowing: {
    intro: string;
    lines: Example[];
  };
  writing: {
    task: string;
    model: Example[];
    checklist: string[];
    minSentences: number;
  };

  practice: Exercise[];
  test: Exercise[];
  summary: { points: string[]; phrases: Example[] };
}

/* --------------------------- Level metadata --------------------------- */

export interface UnitMeta {
  id: string;
  /** `ar` only for A0–A1. */
  title: { en: string; ar?: string };
  description: string;
  /** Slugs of lessons in order. A slug without a file is shown as "coming soon". */
  lessons: { slug: string; title: { en: string; ar?: string } }[];
}

export interface LevelMeta {
  id: LevelId;
  cefr: string;
  title: { en: string; ar?: string };
  explanationLang: ExplanationLang;
  duration: string;
  words: string;
  /** English versions for A0–A1, shown on English (A2+) pages. */
  durationEn?: string;
  wordsEn?: string;
  goals: string[];
  grammar: string[];
  vocabularyTopics: string[];
  skillsAdvice: Partial<Record<Skill, string>>;
  /** Monday first. `day` and `task` are written in the level's language. */
  weeklyPlan: { day: string; task: string }[];
  progressCheck: string[];
  resources: string[];
  units: UnitMeta[];
}

export interface LessonSummary {
  slug: string;
  level: LevelId;
  unit: string;
  title: { en: string; ar?: string };
  available: boolean;
}
