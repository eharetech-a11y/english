"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lesson, LevelMeta } from "@/lib/content/types";
import {
  PASS_MARK,
  addCards,
  completeStep,
  lessonKey,
  savePracticeScore,
  saveTestScore,
  useProgress,
} from "@/lib/progress/store";
import { stopSpeaking } from "@/lib/tts";
import { arrow, arrowBack, tr } from "@/lib/i18n";
import { ExampleRow } from "../Example";
import { inline } from "../Rich";
import { ExerciseSet } from "../exercises/ExerciseSet";
import { IconCheck, IconClock } from "../Icons";
import { LessonLangProvider } from "./LessonLang";
import { ExplanationStep, ListeningStep, ReadingStep, ShadowingStep, SpeakingStep, VocabularyStep, WritingStep } from "./sections";
import { LEGACY_STEP, LESSON_STEPS, type LessonStepId } from "@/lib/lessonSteps";
import { t } from "./strings";

const STEPS = LESSON_STEPS;
type StepId = LessonStepId;

/** The Review step runs in three parts: practice, then the test, then the summary. */
const REVIEW_PARTS = [
  { id: "practice", ar: "التدريب", en: "Practice" },
  { id: "test", ar: "الاختبار", en: "Test" },
  { id: "summary", ar: "الملخّص", en: "Summary" },
] as const;
type ReviewPart = (typeof REVIEW_PARTS)[number]["id"];

export function LessonPlayer({
  lesson,
  level,
  next,
}: {
  lesson: Lesson;
  level: Pick<LevelMeta, "id" | "cefr" | "title">;
  next?: { slug: string; title: { en: string; ar?: string } } | null;
}) {
  const lang = lesson.explanationLang;
  const key = lessonKey(lesson.level, lesson.slug);
  const lp = useProgress((p) => p.lessons[key]);
  const [step, setStep] = useState<StepId>("grammar");
  const [part, setPart] = useState<ReviewPart>("practice");

  // Keep the current step in the URL hash so refresh/back returns to the same place.
  useEffect(() => {
    const sync = () => {
      const raw = window.location.hash.slice(1);
      const fromHash = (LEGACY_STEP[raw] ?? raw) as StepId;
      if (STEPS.some((s) => s.id === fromHash)) {
        stopSpeaking();
        setStep(fromHash);
        if (raw === "test" || raw === "summary") setPart(raw);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function go(id: StepId) {
    stopSpeaking();
    setStep(id);
    history.replaceState(null, "", `#${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const index = STEPS.findIndex((s) => s.id === step);
  const done = new Set<string>((lp?.steps ?? []).map((s) => (s === "explain" ? "grammar" : s === "test" ? "review" : s)));
  const title = lang === "ar" && lesson.title.ar ? lesson.title.ar : lesson.title.en;

  function finishStep() {
    completeStep(lesson.level, lesson.slug, step);
    if (step === "vocab") addCards(lesson.level, lesson.slug, lesson.vocabulary);
    if (index + 1 < STEPS.length) go(STEPS[index + 1].id);
  }

  return (
    <LessonLangProvider lang={lang}>
      <article className="mx-auto max-w-3xl px-4 pt-5 pb-8">
        {/* Header */}
        <header className="mb-5">
          <nav className="mb-2 flex items-center gap-1.5 text-sm text-muted" aria-label="breadcrumb">
            <Link href={`/levels/${level.id}`} className="font-semibold text-brand-600 hover:underline dark:text-brand-300" lang="en">
              {level.cefr}
            </Link>
            <span>·</span>
            <span className="flex items-center gap-1">
              <IconClock size={14} /> {lesson.minutes} {tr(lang, "دقيقة", "min")}
            </span>
            {lp?.completedAt && (
              <>
                <span>·</span>
                <span className="flex items-center gap-1 font-semibold text-brand-500">
                  <IconCheck size={14} /> {tr(lang, "مكتمل", "Completed")}
                </span>
              </>
            )}
          </nav>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
          {lang === "ar" && (
            <p className="mt-0.5 font-semibold text-muted">
              <bdi lang="en">{lesson.title.en}</bdi>
            </p>
          )}
          <p className="mt-3 leading-7 text-muted">{inline(lesson.description)}</p>
        </header>

        {/* Stepper */}
        <nav className="sticky top-14 z-20 -mx-4 mb-5 border-b border-line bg-canvas/95 px-4 pt-3 pb-3 backdrop-blur" aria-label={tr(lang, "خطوات الدرس", "Lesson steps")}>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-bold">{STEPS[index][lang]}</span>
            <span className="text-muted" dir="ltr">
              {index + 1} / {STEPS.length}
            </span>
          </div>
          <ol className="flex gap-1">
            {STEPS.map((s, i) => (
              <li key={s.id} className="flex-1">
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  aria-label={`${i + 1}. ${s[lang]}`}
                  aria-current={s.id === step ? "step" : undefined}
                  className={`block h-1.5 w-full rounded-full transition ${
                    s.id === step ? "bg-accent-500" : done.has(s.id) ? "bg-brand-500" : "bg-line hover:bg-gray"
                  }`}
                />
              </li>
            ))}
          </ol>
        </nav>

        {step === "grammar" && (
          <section className="card mb-4">
            <p className="eyebrow mb-2">{tr(lang, "أهداف الدرس", "Objectives")}</p>
            <ul className="space-y-1.5">
              {lesson.objectives.map((o, i) => (
                <li key={i} className="flex gap-2 leading-7">
                  <IconCheck size={18} className="mt-1 shrink-0 text-brand-500" />
                  <span>{inline(o)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Step content */}
        <div key={step}>
          {step === "grammar" && <ExplanationStep lesson={lesson} />}
          {step === "vocab" && <VocabularyStep lesson={lesson} />}
          {step === "listen" && (
            <div className="space-y-4">
              <ListeningStep lesson={lesson} />
              <ReadingStep lesson={lesson} />
            </div>
          )}
          {step === "shadow" && <ShadowingStep lesson={lesson} />}
          {step === "speak" && <SpeakingStep lesson={lesson} />}
          {step === "write" && <WritingStep lesson={lesson} />}
          {step === "review" && (
            <div className="mb-4 flex gap-1 rounded-xl bg-soft p-1" role="tablist">
              {REVIEW_PARTS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={part === r.id}
                  onClick={() => setPart(r.id)}
                  className={`flex-1 rounded-lg px-2 py-1.5 text-sm font-semibold transition ${
                    part === r.id ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                  }`}
                >
                  {r[lang]}
                </button>
              ))}
            </div>
          )}
          {step === "review" && part === "practice" && (
            <section className="card">
              <ExerciseSet
                items={lesson.practice}
                onFinish={(score) => {
                  savePracticeScore(lesson.level, lesson.slug, score);
                  completeStep(lesson.level, lesson.slug, "practice");
                }}
                renderResult={(_, restart) => (
                  <div className="mt-5 flex justify-center gap-2">
                    <button className="btn-ghost" onClick={restart}>
                      {t("retry", lang)}
                    </button>
                    <button className="btn-primary" onClick={() => { setPart("test"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                      {REVIEW_PARTS[1][lang]} {arrow(lang)}
                    </button>
                  </div>
                )}
              />
            </section>
          )}
          {step === "review" && part === "test" && (
            <section className="card">
              <h2 className="section-title">{tr(lang, "اختبار نهاية الدرس", "End-of-lesson test")}</h2>
              <p className="mt-1 mb-5 text-sm text-muted">
                {tr(lang, "تحتاج 70% أو أكثر لإكمال الدرس.", "Score 70% or more to complete the lesson.")}
                {lp?.testScore !== undefined && (
                  <span className="ms-1 font-semibold text-ink" dir="ltr">
                    ({tr(lang, "أفضل نتيجة", "best")}: {Math.round(lp.testScore * 100)}%)
                  </span>
                )}
              </p>
              <ExerciseSet
                items={lesson.test}
                onFinish={(score) => {
                  saveTestScore(lesson.level, lesson.slug, score);
                  completeStep(lesson.level, lesson.slug, "review");
                }}
                renderResult={(score, restart) => (
                  <div className="mt-4">
                    <p className={`font-semibold ${score >= PASS_MARK ? "text-brand-500" : "text-accent-500"}`}>
                      {score >= PASS_MARK ? t("passed", lang) : t("failed", lang)}
                    </p>
                    <div className="mt-5 flex justify-center gap-2">
                      <button className="btn-ghost" onClick={restart}>
                        {t("retry", lang)}
                      </button>
                      <button className="btn-primary" onClick={() => { setPart("summary"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                        {REVIEW_PARTS[2][lang]} {arrow(lang)}
                      </button>
                    </div>
                  </div>
                )}
              />
            </section>
          )}
          {step === "review" && part === "summary" && (
            <div className="space-y-4">
              <section className="card">
                <h2 className="section-title mb-3">{tr(lang, "ملخّص الدرس", "Summary")}</h2>
                <ul className="space-y-2">
                  {lesson.summary.points.map((p, i) => (
                    <li key={i} className="flex gap-2 leading-7">
                      <IconCheck size={18} className="mt-1 shrink-0 text-brand-500" />
                      <span>{inline(p)}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="card">
                <h3 className="section-title mb-3">{tr(lang, "العبارات الأساسية", "Key phrases")}</h3>
                <div className="space-y-2">
                  {lesson.summary.phrases.map((ex, i) => (
                    <ExampleRow key={i} ex={ex} />
                  ))}
                </div>
              </section>
              <section className="card flex flex-wrap items-center gap-3">
                <div className="min-w-48 flex-1">
                  <p className="font-bold">
                    {lp?.completedAt
                      ? tr(lang, "أكملت هذا الدرس!", "Lesson completed!")
                      : tr(lang, "لم تجتز الاختبار بعد.", "You haven't passed the test yet.")}
                  </p>
                  <p className="text-sm text-muted">
                    {tr(lang, "أُضيفت مفردات الدرس إلى المراجعة. راجعها غدًا.", "The lesson's words are in your review deck. Review them tomorrow.")}
                  </p>
                </div>
                <Link href="/review" className="btn-ghost">
                  {tr(lang, "المراجعة", "Review")}
                </Link>
                <Link href={next ? `/levels/${level.id}/${next.slug}` : `/levels/${level.id}`} className="btn-primary">
                  {next ? tr(lang, "الدرس التالي", "Next lesson") : tr(lang, "العودة إلى المستوى", "Back to level")} {arrow(lang)}
                </Link>
              </section>
            </div>
          )}
        </div>

        {/* Bottom controls (steps with their own flow have none) */}
        {step !== "review" && (
          <div className="mt-6 flex items-center justify-between gap-2">
            <button className="btn-ghost" onClick={() => index > 0 && go(STEPS[index - 1].id)} disabled={index === 0}>
              {arrowBack(lang)} {t("prev", lang)}
            </button>
            <button className="btn-primary" onClick={finishStep}>
              {done.has(step) ? t("next", lang) : tr(lang, "أنهيت هذه الخطوة", "Done, continue")} {arrow(lang)}
            </button>
          </div>
        )}
      </article>
    </LessonLangProvider>
  );
}
