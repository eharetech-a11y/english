"use client";

import Link from "next/link";
import { useState } from "react";
import type { LevelId } from "@/lib/content/types";
import { scorePlacement, type PlacementQuestion } from "@/lib/placement";
import { savePlacement } from "@/lib/progress/store";
import { SpeakButton } from "../SpeakButton";

const LEVEL_NAME: Record<LevelId, string> = { "a0-a1": "A0–A1", a2: "A2", b1: "B1", b2: "B2" };
const DONT_KNOW = -1;

export function PlacementTest({ questions }: { questions: PlacementQuestion[] }) {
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
        <p className="text-5xl">📝</p>
        <p className="mt-3 leading-7">
          الأسئلة مرتّبة من الأسهل إلى الأصعب. ستحصل في النهاية على المستوى المناسب للبدء، ويمكنك إعادة الاختبار كل 4 أسابيع لقياس تقدّمك.
        </p>
        <button className="btn-primary mt-5" onClick={() => setI(0)}>
          ابدأ الاختبار
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <div className="card mt-6">
        <p className="text-center text-sm text-muted">مستواك المقترح للبدء</p>
        <p className="my-2 text-center text-5xl font-extrabold text-brand-600" lang="en">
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
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-canvas">
                  <div className={`h-full rounded-full ${pct >= 70 ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${pct}%` }} />
                </div>
                <span className="w-16 text-end" dir="ltr">
                  {correct}/{total}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm leading-7 text-muted">
          تنتقل إلى المستوى التالي عندما تحصل على 70% أو أكثر في أسئلته. اخترنا لك مستواك الحالي، ويمكنك تغييره من صفحة أي مستوى.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link href={`/levels/${result.level}`} className="btn-primary">
            ابدأ {LEVEL_NAME[result.level]} ←
          </Link>
          <button
            className="btn-ghost"
            onClick={() => {
              setAnswers({});
              setResult(null);
              setI(0);
            }}
          >
            أعد الاختبار
          </button>
        </div>
      </div>
    );
  }

  const q = questions[i];
  return (
    <div className="card mt-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-canvas">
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
            <button key={k} onClick={() => answer(k)} className="min-h-12 rounded-xl border-2 border-line bg-surface px-4 text-start font-medium hover:border-brand-400">
              {o}
            </button>
          ))}
        </div>
      </div>
      <button onClick={() => answer(DONT_KNOW)} className="btn mt-3 w-full text-muted hover:text-ink">
        لا أعرف
      </button>
    </div>
  );
}
