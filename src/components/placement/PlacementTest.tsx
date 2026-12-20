"use client";

import Link from "next/link";
import { useState } from "react";
import type { LevelId } from "@/lib/content/types";
import { scorePlacement, type PlacementQuestion } from "@/lib/placement";
import { savePlacement } from "@/lib/progress/store";
import { SpeakButton } from "../SpeakButton";
import { arrow, tr, useUiLang } from "@/lib/i18n";

const LEVEL_NAME: Record<LevelId, string> = { "a0-a1": "A0–A1", a2: "A2", b1: "B1", b2: "B2" };
const DONT_KNOW = -1;

export function PlacementTest({ questions }: { questions: PlacementQuestion[] }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <Intro count={questions.length} />
      <Runner questions={questions} />
    </div>
  );
}

function Intro({ count }: { count: number }) {
  const lang = useUiLang();
  return (
    <>
      <h1 className="text-2xl font-extrabold">{tr(lang, "اختبار تحديد المستوى", "Placement test")}</h1>
      <p className="mt-1 text-sm leading-7 text-muted">
        {tr(
          lang,
          `${count} سؤالًا من A1 إلى B2 (قواعد، مفردات، قراءة، استماع). اختر «لا أعرف» بدل التخمين. حوالي 10 دقائق.`,
          `${count} questions from A1 to B2 (grammar, vocabulary, reading, listening). Choose "I don't know" instead of guessing. About 10 minutes.`,
        )}
      </p>
    </>
  );
}

function Runner({ questions }: { questions: PlacementQuestion[] }) {
  const lang = useUiLang();
  const [i, setI] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<ReturnType<typeof scorePlacement> | null>(null);

  function answer(value: number) {
    const q = questions[i];
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    if (i + 1 < questions.length) setI(i + 1);
    else {
      const r = scorePlacement(questions, next);
      const correct = Object.values(r.byLevel).reduce((s, x) => s + x.correct, 0);
      savePlacement(r.level, correct / questions.length);
      setResult(r);
    }
  }

  if (i === -1) {
    return (
      <div className="card mt-6 text-center">
        <p className="leading-7">
          {tr(
            lang,
            "الأسئلة من الأسهل إلى الأصعب. في النهاية تحصل على المستوى المناسب للبدء. أعد الاختبار كل 4 أسابيع لقياس تقدّمك.",
            "Questions go from easy to hard. At the end you get the right level to start at. Retake it every 4 weeks to measure progress.",
          )}
        </p>
        <button className="btn-primary mt-5" onClick={() => setI(0)}>
          {tr(lang, "ابدأ الاختبار", "Start the test")}
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <div className="card mt-6">
        <p className="text-center text-sm text-muted">{tr(lang, "مستواك المقترح للبدء", "Your suggested starting level")}</p>
        <p className="my-2 text-center text-5xl font-extrabold text-accent-500" lang="en">
          {LEVEL_NAME[result.level]}
        </p>
        <ul className="mt-4 space-y-2">
          {(Object.keys(result.byLevel) as LevelId[]).map((l) => {
            const { correct, total } = result.byLevel[l];
            const pct = total ? Math.round((correct / total) * 100) : 0;
            return (
              <li key={l} className="flex items-center gap-3 text-sm">
                <span className="w-14 font-bold" lang="en">
                  {LEVEL_NAME[l]}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-soft">
                  <div className={`h-full rounded-full ${pct >= 70 ? "bg-brand-500" : "bg-gray"}`} style={{ width: `${pct}%` }} />
                </div>
                <span className="w-16 text-end" dir="ltr">
                  {correct}/{total}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm leading-7 text-muted">
          {tr(
            lang,
            "تنتقل إلى المستوى التالي عندما تحصل على 70% أو أكثر في أسئلته. يمكنك تغيير مستواك من صفحة أي مستوى.",
            "You pass a level with 70% or more on its questions. You can change your level from any level page.",
          )}
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link href={`/levels/${result.level}`} className="btn-primary">
            {tr(lang, "ابدأ", "Start")} {LEVEL_NAME[result.level]} {arrow(lang)}
          </Link>
          <button
            className="btn-ghost"
            onClick={() => {
              setAnswers({});
              setResult(null);
              setI(0);
            }}
          >
            {tr(lang, "أعد الاختبار", "Retake")}
          </button>
        </div>
      </div>
    );
  }

  const q = questions[i];
  return (
    <div className="card mt-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-soft">
          <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(i / questions.length) * 100}%` }} />
        </div>
        <span className="text-xs font-semibold text-muted" dir="ltr">
          {i + 1}/{questions.length}
        </span>
      </div>
      <div dir="ltr" lang="en">
        <div className="flex items-start gap-3">
          {q.audioText && <SpeakButton text={q.audioText} label="Listen" />}
          <p className="text-lg font-semibold leading-8">{q.question}</p>
        </div>
        <div className="mt-4 grid gap-2">
          {q.options.map((o, k) => (
            <button key={k} onClick={() => answer(k)} className="min-h-12 rounded-xl border-2 border-line bg-surface px-4 text-start font-medium hover:border-brand-300">
              {o}
            </button>
          ))}
        </div>
      </div>
      <button onClick={() => answer(DONT_KNOW)} className="btn mt-3 w-full text-muted hover:text-ink">
        {tr(lang, "لا أعرف", "I don't know")}
      </button>
    </div>
  );
}
