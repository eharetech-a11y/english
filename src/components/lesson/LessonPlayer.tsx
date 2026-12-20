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
import { ExampleRow } from "../Example";
import { inline } from "../Rich";
import { ExerciseSet } from "../exercises/ExerciseSet";
import { ArabicHintToggle, LessonLangProvider } from "./LessonLang";
import { ExplanationStep, ListeningStep, ReadingStep, SpeakingStep, VocabularyStep, WritingStep } from "./sections";
import { t } from "./strings";

const STEPS = [
  { id: "explain", icon: "📘", ar: "الشرح", en: "Explanation" },
  { id: "vocab", icon: "🔤", ar: "المفردات", en: "Vocabulary" },
  { id: "listen", icon: "🎧", ar: "الاستماع", en: "Listening" },
  { id: "read", icon: "📖", ar: "القراءة", en: "Reading" },
  { id: "practice", icon: "🧩", ar: "التدريب", en: "Practice" },
  { id: "speak", icon: "🎤", ar: "المحادثة والظل", en: "Speaking & shadowing" },
  { id: "write", icon: "✍️", ar: "الكتابة", en: "Writing" },
  { id: "test", icon: "📝", ar: "الاختبار", en: "Test" },
  { id: "summary", icon: "⭐", ar: "الملخّص", en: "Summary" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

export function LessonPlayer({
  lesson,
  level,
  next,
}: {
  lesson: Lesson;
  level: Pick<LevelMeta, "id" | "cefr" | "title">;
  next?: { slug: string; title: { en: string; ar: string } } | null;
}) {
  const lang = lesson.explanationLang;
  const key = lessonKey(lesson.level, lesson.slug);
  const lp = useProgress((p) => p.lessons[key]);
  const [step, setStep] = useState<StepId>("explain");

  // Keep the current step in the URL hash so refresh/back returns to the same place.
  useEffect(() => {
    const sync = () => {
      const fromHash = window.location.hash.slice(1) as StepId;
      if (STEPS.some((s) => s.id === fromHash)) {
        stopSpeaking();
        setStep(fromHash);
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
  const done = new Set(lp?.steps ?? []);

  function finishStep() {
    completeStep(lesson.level, lesson.slug, step);
    if (step === "vocab") addCards(lesson.level, lesson.slug, lesson.vocabulary);
    if (index + 1 < STEPS.length) go(STEPS[index + 1].id);
  }

  const arrowNext = lang === "ar" ? "←" : "→";
  const arrowPrev = lang === "ar" ? "→" : "←";

  return (
    <LessonLangProvider lang={lang}>
      <article className="mx-auto max-w-3xl px-4 pb-8 pt-4">
        {/* Header */}
        <header className="mb-4">
          <nav className="mb-2 text-sm text-muted" aria-label="breadcrumb">
            <Link href="/levels" className="hover:text-ink">
              {lang === "ar" ? "المستويات" : "Levels"}
            </Link>
            <span className="mx-1.5">/</span>
            <Link href={`/levels/${level.id}`} className="hover:text-ink" lang="en">
              {level.cefr}
            </Link>
          </nav>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{lang === "ar" ? lesson.title.ar : lesson.title.en}</h1>
          {lang === "ar" && (
            <p className="font-semibold text-brand-600 dark:text-brand-300">
              <bdi lang="en">{lesson.title.en}</bdi>
            </p>
          )}
          <p className="mt-2 leading-7 text-muted">{inline(lesson.description)}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="chip">⏱️ {lesson.minutes} {lang === "ar" ? "دقيقة" : "min"}</span>
            {lp?.completedAt && <span className="chip border-emerald-300 text-emerald-700 dark:text-emerald-300">✓ {lang === "ar" ? "مكتمل" : "Completed"}</span>}
            {lang === "en" && <ArabicHintToggle />}
          </div>
          {step === "explain" && (
            <div className="card mt-4">
              <h2 className="mb-2 font-bold">{lang === "ar" ? "🎯 في نهاية هذا الدرس ستستطيع:" : "🎯 By the end of this lesson you can:"}</h2>
              <ul className="list-inside list-disc space-y-1 leading-7">
                {lesson.objectives.map((o, i) => (
                  <li key={i}>{inline(o)}</li>
                ))}
              </ul>
            </div>
          )}
        </header>

        {/* Step navigation */}
        <nav
          className="sticky top-14 z-20 -mx-4 mb-4 overflow-x-auto border-b border-line bg-canvas/90 px-4 py-2 backdrop-blur [scrollbar-width:none]"
          aria-label={lang === "ar" ? "خطوات الدرس" : "Lesson steps"}
        >
          <ol className="flex w-max gap-1.5">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  aria-current={s.id === step ? "step" : undefined}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                    s.id === step
                      ? "bg-brand-600 text-white"
                      : done.has(s.id)
                        ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100"
                        : "bg-surface text-muted hover:text-ink"
                  }`}
                >
                  <span aria-hidden>{done.has(s.id) && s.id !== step ? "✓" : s.icon}</span>
                  <span className="whitespace-nowrap">
                    <bdi className="opacity-70">{i + 1}</bdi> {s[lang]}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* Step content */}
        <div key={step}>
          {step === "explain" && <ExplanationStep lesson={lesson} />}
          {step === "vocab" && <VocabularyStep lesson={lesson} />}
          {step === "listen" && <ListeningStep lesson={lesson} />}
          {step === "read" && <ReadingStep lesson={lesson} />}
          {step === "practice" && (
            <section className="card">
              <ExerciseSet
                items={lesson.practice}
                onFinish={(score) => {
                  savePracticeScore(lesson.level, lesson.slug, score);
                  completeStep(lesson.level, lesson.slug, "practice");
                }}
                renderResult={(_, restart) => (
                  <div className="mt-4 flex justify-center gap-2">
                    <button className="btn-ghost" onClick={restart}>
                      {t("retry", lang)}
                    </button>
                    <button className="btn-primary" onClick={() => go("speak")}>
                      {t("next", lang)} {arrowNext}
                    </button>
                  </div>
                )}
              />
            </section>
          )}
          {step === "speak" && <SpeakingStep lesson={lesson} />}
          {step === "write" && <WritingStep lesson={lesson} />}
          {step === "test" && (
            <section className="card">
              <h2 className="section-title mb-1">{lang === "ar" ? "📝 اختبار نهاية الدرس" : "📝 End-of-lesson test"}</h2>
              <p className="mb-4 text-sm text-muted">
                {lang === "ar" ? "تحتاج 70% أو أكثر لإكمال الدرس." : "Score 70% or more to complete the lesson."}
                {lp?.testScore !== undefined && (
                  <span className="ms-2 font-semibold" dir="ltr">
                    ({lang === "ar" ? "أفضل نتيجة" : "best"}: {Math.round(lp.testScore * 100)}%)
                  </span>
                )}
              </p>
              <ExerciseSet
                items={lesson.test}
                onFinish={(score) => {
                  saveTestScore(lesson.level, lesson.slug, score);
                  completeStep(lesson.level, lesson.slug, "test");
                }}
                renderResult={(score, restart) => (
                  <div className="mt-4">
                    <p className={`font-semibold ${score >= PASS_MARK ? "text-emerald-600" : "text-rose-600"}`}>
                      {score >= PASS_MARK ? t("passed", lang) : t("failed", lang)}
                    </p>
                    <div className="mt-4 flex justify-center gap-2">
                      <button className="btn-ghost" onClick={restart}>
                        {t("retry", lang)}
                      </button>
                      <button className="btn-primary" onClick={() => go("summary")}>
                        {STEPS[8][lang]} {arrowNext}
                      </button>
                    </div>
                  </div>
                )}
              />
            </section>
          )}
          {step === "summary" && (
            <div className="space-y-4">
              <section className="card">
                <h2 className="section-title mb-3">{lang === "ar" ? "⭐ ملخّص الدرس" : "⭐ Lesson summary"}</h2>
                <ul className="space-y-2">
                  {lesson.summary.points.map((p, i) => (
                    <li key={i} className="flex gap-2 leading-7">
                      <span className="text-emerald-600">✓</span>
                      <span>{inline(p)}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="card">
                <h3 className="mb-3 font-bold">{lang === "ar" ? "عبارات الدرس الأساسية" : "Key phrases"}</h3>
                <div className="space-y-2">
                  {lesson.summary.phrases.map((ex, i) => (
                    <ExampleRow key={i} ex={ex} />
                  ))}
                </div>
              </section>
              <section className="card flex flex-wrap items-center gap-3">
                <div className="flex-1">
                  <p className="font-bold">
                    {lp?.completedAt
                      ? lang === "ar"
                        ? "🎉 أكملت هذا الدرس!"
                        : "🎉 Lesson completed!"
                      : lang === "ar"
                        ? "لم تجتز الاختبار بعد."
                        : "You haven't passed the test yet."}
                  </p>
                  <p className="text-sm text-muted">
                    {lang === "ar"
                      ? "أُضيفت مفردات الدرس إلى بطاقات المراجعة. راجعها غدًا."
                      : "The lesson's words are now in your review deck. Review them tomorrow."}
                  </p>
                </div>
                <Link href="/review" className="btn-ghost">
                  🃏 {lang === "ar" ? "المراجعة" : "Review"}
                </Link>
                {next ? (
                  <Link href={`/levels/${level.id}/${next.slug}`} className="btn-primary">
                    {lang === "ar" ? "الدرس التالي" : "Next lesson"} {arrowNext}
                  </Link>
                ) : (
                  <Link href={`/levels/${level.id}`} className="btn-primary">
                    {lang === "ar" ? "العودة إلى المستوى" : "Back to level"}
                  </Link>
                )}
              </section>
            </div>
          )}
        </div>

        {/* Bottom step controls (not for steps with their own flow) */}
        {step !== "practice" && step !== "test" && step !== "summary" && (
          <div className="mt-6 flex items-center justify-between gap-2">
            <button className="btn-ghost" onClick={() => index > 0 && go(STEPS[index - 1].id)} disabled={index === 0}>
              {arrowPrev} {t("prev", lang)}
            </button>
            <button className="btn-primary" onClick={finishStep}>
              {done.has(step) ? t("next", lang) : lang === "ar" ? "أنهيت هذه الخطوة" : "Mark done"} {arrowNext}
            </button>
          </div>
        )}
      </article>
    </LessonLangProvider>
  );
}
