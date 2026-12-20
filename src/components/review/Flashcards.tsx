"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { reviewCard, useHydrated, useProgress } from "@/lib/progress/store";
import { isDue, previewInterval, type Grade } from "@/lib/srs";
import { SpeakButton } from "../SpeakButton";

const GRADES: { grade: Grade; label: string; cls: string }[] = [
  { grade: 0, label: "لم أتذكر", cls: "bg-rose-600 hover:bg-rose-700" },
  { grade: 3, label: "صعب", cls: "bg-amber-500 hover:bg-amber-600" },
  { grade: 4, label: "جيد", cls: "bg-emerald-600 hover:bg-emerald-700" },
  { grade: 5, label: "سهل", cls: "bg-brand-600 hover:bg-brand-700" },
];

export function Flashcards() {
  const cards = useProgress((p) => p.cards);
  const hydrated = useHydrated();
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState<"en-ar" | "ar-en">("en-ar");
  const [reviewed, setReviewed] = useState(0);

  const due = useMemo(
    () => Object.values(cards).filter((c) => isDue(c)).sort((a, b) => a.due - b.due),
    [cards],
  );
  const total = Object.keys(cards).length;
  const card = due[0];

  if (!hydrated) return <div className="card mt-6 h-72 animate-pulse" />;

  if (total === 0) {
    return (
      <div className="card mt-6 text-center">
        <p className="text-5xl">📭</p>
        <p className="mt-3 font-bold">لا توجد بطاقات بعد</p>
        <p className="mt-1 text-sm text-muted">أكمل خطوة «المفردات» في أي درس لتُضاف كلماته هنا.</p>
        <Link href="/levels/a0-a1" className="btn-primary mt-4">
          ابدأ أول درس
        </Link>
      </div>
    );
  }

  if (!card) {
    const nextDue = Math.min(...Object.values(cards).map((c) => c.due));
    const hours = Math.max(1, Math.round((nextDue - Date.now()) / 3_600_000));
    return (
      <div className="card mt-6 text-center">
        <p className="text-5xl">🎉</p>
        <p className="mt-3 font-bold">أنهيت مراجعة اليوم!</p>
        <p className="mt-1 text-sm text-muted">
          راجعت {reviewed} بطاقة. المراجعة التالية بعد حوالي {hours} ساعة. لديك {total} بطاقة في المجموع.
        </p>
      </div>
    );
  }

  const front =
    direction === "en-ar" ? (
      <div className="flex flex-col items-center gap-3">
        {card.emoji && <span className="text-6xl">{card.emoji}</span>}
        <p lang="en" className="text-4xl font-extrabold">
          {card.word}
        </p>
        {card.ipa && (
          <p lang="en" className="font-mono text-muted">
            {card.ipa}
          </p>
        )}
      </div>
    ) : (
      <div className="flex flex-col items-center gap-3">
        {card.emoji && <span className="text-6xl">{card.emoji}</span>}
        <p className="text-3xl font-extrabold">{card.ar}</p>
      </div>
    );

  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="chip">متبقٍ: {due.length}</span>
        <div className="flex rounded-xl border border-line p-0.5 text-xs" role="group" aria-label="اتجاه البطاقة">
          {(["en-ar", "ar-en"] as const).map((d) => (
            <button
              key={d}
              onClick={() => {
                setDirection(d);
                setFlipped(false);
              }}
              className={`rounded-lg px-3 py-1.5 font-semibold ${direction === d ? "bg-brand-600 text-white" : "text-muted"}`}
              aria-pressed={direction === d}
            >
              {d === "en-ar" ? "EN → ع" : "ع → EN"}
            </button>
          ))}
        </div>
      </div>

      <div className="card relative flex min-h-80 flex-col items-center justify-center text-center">
        <div className="absolute end-3 top-3">
          <SpeakButton text={card.word} />
        </div>
        {front}
        {flipped ? (
          <div className="mt-6 w-full border-t border-line pt-4">
            {direction === "en-ar" ? (
              <p className="text-2xl font-bold text-brand-700 dark:text-brand-300">{card.ar}</p>
            ) : (
              <p lang="en" className="text-3xl font-bold text-brand-700 dark:text-brand-300">
                {card.word}
              </p>
            )}
            <div className="mt-3 flex items-start justify-center gap-2">
              <SpeakButton text={card.example.en} size="sm" />
              <div>
                <p lang="en" dir="ltr">
                  {card.example.en}
                </p>
                <p className="text-sm text-muted">{card.example.ar}</p>
              </div>
            </div>
          </div>
        ) : (
          <button className="btn-primary mt-8" onClick={() => setFlipped(true)} autoFocus>
            أظهر الإجابة
          </button>
        )}
      </div>

      {flipped && (
        <div className="mt-4 grid grid-cols-4 gap-2">
          {GRADES.map((g) => (
            <button
              key={g.grade}
              className={`btn flex-col gap-0 py-2 text-white ${g.cls}`}
              onClick={() => {
                reviewCard(card.id, g.grade);
                setReviewed((n) => n + 1);
                setFlipped(false);
              }}
            >
              <span>{g.label}</span>
              <span className="text-[11px] font-normal opacity-80">{previewInterval(card, g.grade)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
