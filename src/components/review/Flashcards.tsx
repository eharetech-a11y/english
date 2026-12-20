"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { reviewCard, useHydrated, useProgress } from "@/lib/progress/store";
import { isDue, previewInterval, type Card, type Grade } from "@/lib/srs";
import { tr, useUiLang } from "@/lib/i18n";
import { SpeakButton } from "../SpeakButton";

const meaningOf = (c: Card) => c.meaning ?? c.ar ?? "";

export function Flashcards() {
  const lang = useUiLang();
  const cards = useProgress((p) => p.cards);
  const hydrated = useHydrated();
  const [flipped, setFlipped] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  const due = useMemo(() => Object.values(cards).filter((c) => isDue(c)).sort((a, b) => a.due - b.due), [cards]);
  const total = Object.keys(cards).length;
  const card = due[0];

  const GRADES: { grade: Grade; label: string; cls: string }[] = [
    { grade: 0, label: tr(lang, "لم أتذكر", "Again"), cls: "bg-accent-500 text-white hover:bg-accent-600" },
    { grade: 3, label: tr(lang, "صعب", "Hard"), cls: "bg-soft text-ink hover:bg-line" },
    { grade: 4, label: tr(lang, "جيد", "Good"), cls: "bg-brand-500 text-white hover:bg-brand-600" },
    { grade: 5, label: tr(lang, "سهل", "Easy"), cls: "bg-navy text-snow hover:opacity-90 dark:bg-snow dark:text-navy" },
  ];

  let body: React.ReactNode;
  if (!hydrated) body = <div className="card mt-6 h-80 animate-pulse" />;
  else if (total === 0) {
    body = (
      <div className="card mt-6 text-center">
        <p className="font-bold">{tr(lang, "لا توجد بطاقات بعد", "No cards yet")}</p>
        <p className="mt-1 text-sm text-muted">
          {tr(lang, "أكمل خطوة «المفردات» في أي درس لتُضاف كلماته هنا.", "Finish the Vocabulary step of any lesson to add its words here.")}
        </p>
        <Link href="/levels" className="btn-primary mt-5">
          {tr(lang, "ابدأ درسًا", "Start a lesson")}
        </Link>
      </div>
    );
  } else if (!card) {
    const nextDue = Math.min(...Object.values(cards).map((c) => c.due));
    const hours = Math.max(1, Math.round((nextDue - Date.now()) / 3_600_000));
    body = (
      <div className="card mt-6 text-center">
        <p className="text-4xl">🎉</p>
        <p className="mt-3 font-bold">{tr(lang, "أنهيت مراجعة اليوم!", "You're done for today!")}</p>
        <p className="mt-1 text-sm text-muted">
          {tr(lang, `راجعت ${reviewed} بطاقة. المراجعة التالية بعد حوالي ${hours} ساعة.`, `You reviewed ${reviewed} cards. Next review in about ${hours} h.`)}
        </p>
      </div>
    );
  } else {
    const cardIsArabic = card.level === "a0-a1";
    const meaning = (
      <p lang={cardIsArabic ? "ar" : "en"} dir={cardIsArabic ? "rtl" : "ltr"} className={cardIsArabic ? "text-2xl font-bold" : "text-lg font-semibold"}>
        {meaningOf(card)}
      </p>
    );
    const word = (
      <div>
        <p lang="en" className="text-4xl font-extrabold">
          {card.word}
        </p>
        {card.ipa && (
          <p lang="en" className="mt-1 font-mono text-sm text-muted">
            {card.ipa}
          </p>
        )}
      </div>
    );
    body = (
      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="chip">
            {tr(lang, "متبقٍ", "Left")}: {due.length}
          </span>
          <button
            className="chip hover:text-ink"
            onClick={() => {
              setReverse((r) => !r);
              setFlipped(false);
            }}
          >
            {reverse ? tr(lang, "المعنى ← الكلمة", "Meaning → word") : tr(lang, "الكلمة ← المعنى", "Word → meaning")}
          </button>
        </div>

        <div className="card relative flex min-h-80 flex-col items-center justify-center gap-4 text-center">
          <div className="absolute end-4 top-4">
            <SpeakButton text={card.word} />
          </div>
          {card.emoji && <span className="text-5xl">{card.emoji}</span>}
          {reverse ? meaning : word}
          {flipped ? (
            <div className="w-full border-t border-line pt-4">
              <div className="text-brand-600 dark:text-brand-300">{reverse ? word : meaning}</div>
              <div className="mt-3 flex items-start justify-center gap-2 text-sm">
                <SpeakButton text={card.example.en} size="sm" />
                <div>
                  <p lang="en" dir="ltr">
                    {card.example.en}
                  </p>
                  {cardIsArabic && card.example.ar && (
                    <p lang="ar" dir="rtl" className="text-muted">
                      {card.example.ar}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <button className="btn-primary mt-4" onClick={() => setFlipped(true)} autoFocus>
              {tr(lang, "أظهر الإجابة", "Show answer")}
            </button>
          )}
        </div>

        {flipped && (
          <div className="mt-4 grid grid-cols-4 gap-2">
            {GRADES.map((g) => (
              <button
                key={g.grade}
                className={`btn flex-col gap-0 py-2 ${g.cls}`}
                onClick={() => {
                  reviewCard(card.id, g.grade);
                  setReviewed((n) => n + 1);
                  setFlipped(false);
                }}
              >
                <span>{g.label}</span>
                <span className="text-[11px] font-normal opacity-80">{previewInterval(card, g.grade, lang)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <h1 className="text-2xl font-extrabold">{tr(lang, "المراجعة", "Review")}</h1>
      <p className="mt-1 text-sm leading-7 text-muted">
        {tr(
          lang,
          "كلمات الدروس التي أنهيتها تظهر هنا في الوقت المناسب للمراجعة. راجع يوميًا.",
          "Words from your lessons come back here right before you'd forget them. Review daily.",
        )}
      </p>
      {body}
    </div>
  );
}
