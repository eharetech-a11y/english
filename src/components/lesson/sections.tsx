"use client";

import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@/lib/content/types";
import { speakSequence } from "@/lib/tts";
import { useProgress } from "@/lib/progress/store";
import { ExampleRow } from "../Example";
import { Rich, inline } from "../Rich";
import { SpeakButton } from "../SpeakButton";
import { RecordCompare } from "../RecordCompare";
import { ExerciseSet } from "../exercises/ExerciseSet";
import { ArabicHint, useLessonLang } from "./LessonLang";

const S = {
  pronunciation: { ar: "النطق: انتبه لهذه الأصوات", en: "Pronunciation" },
  mistakes: { ar: "أخطاء شائعة عند المتحدثين بالعربية", en: "Common mistakes for Arabic speakers" },
  tip: { ar: "نصيحة", en: "Tip" },
  playAll: { ar: "تشغيل الحوار", en: "Play dialogue" },
  stop: { ar: "إيقاف", en: "Stop" },
  showText: { ar: "إظهار النص", en: "Show transcript" },
  hideText: { ar: "إخفاء النص", en: "Hide transcript" },
  slow: { ar: "بطيء", en: "Slow" },
  questions: { ar: "أسئلة الفهم", en: "Comprehension questions" },
  tapTranslate: { ar: "اضغط على الفقرة لإظهار الترجمة", en: "Tap a paragraph to show the Arabic translation" },
  showModel: { ar: "أظهر إجابة نموذجية", en: "Show a model answer" },
  phrases: { ar: "عبارات للحفظ", en: "Phrases to remember" },
  repeats: { ar: "مرات التكرار", en: "Repetitions" },
  yourText: { ar: "اكتب هنا بالإنجليزية…", en: "Write here in English…" },
  sentences: { ar: "جمل", en: "sentences" },
  checklist: { ar: "راجع نصّك", en: "Check your text" },
  modelText: { ar: "نص نموذجي", en: "Model text" },
  saved: { ar: "يُحفظ تلقائيًا على جهازك", en: "Saved automatically on this device" },
} as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card">
      <h3 className="section-title mb-3">{title}</h3>
      {children}
    </section>
  );
}

/* ------------------------------ 1. Explanation ------------------------------ */

export function ExplanationStep({ lesson }: { lesson: Lesson }) {
  const { lang } = useLessonLang();
  const g = lesson.grammar;
  return (
    <div className="space-y-4">
      <div className="card">
        <Rich text={g.intro} className="text-[1.05rem]" />
        <ArabicHint text={g.hint} />
      </div>

      {g.steps.map((step, i) => (
        <section key={i} className="card">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">
              {i + 1}
            </span>
            <h3 className="section-title">{inline(step.title)}</h3>
          </div>
          <Rich text={step.body} />
          <ArabicHint text={step.hint} />
          {step.table && (
            <div className="mt-4 overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-sm" dir="ltr" lang="en">
                <thead className="bg-canvas">
                  <tr>
                    {step.table[0].map((h, j) => (
                      <th key={j} className="px-3 py-2 text-start font-semibold" dir="auto">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {step.table.slice(1).map((row, r) => (
                    <tr key={r} className="border-t border-line">
                      {row.map((cell, c) => (
                        <td key={c} className="px-3 py-2" dir="auto">
                          {inline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {step.examples && (
            <div className="mt-4 space-y-2">
              {step.examples.map((ex, j) => (
                <ExampleRow key={j} ex={ex} />
              ))}
            </div>
          )}
          {step.tip && (
            <p className="mt-4 rounded-xl bg-brand-50 p-3 text-sm leading-7 text-brand-900 dark:bg-brand-900/30 dark:text-brand-100">
              <strong>💡 {S.tip[lang]}: </strong>
              {inline(step.tip)}
            </p>
          )}
        </section>
      ))}

      {lesson.pronunciation.length > 0 && (
        <Section title={`🗣️ ${S.pronunciation[lang]}`}>
          <div className="space-y-5">
            {lesson.pronunciation.map((p, i) => (
              <div key={i}>
                <h4 className="font-bold">
                  {inline(p.title)}{" "}
                  {p.sound && (
                    <bdi lang="en" dir="ltr" className="font-mono text-brand-600 dark:text-brand-300">
                      {p.sound}
                    </bdi>
                  )}
                </h4>
                <Rich text={p.body} className="mt-1 text-[0.95rem]" />
                <ArabicHint text={p.hint} />
                <div className="mt-2 space-y-2">
                  {p.examples.map((ex, j) => (
                    <ExampleRow key={j} ex={ex} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {lesson.mistakes.length > 0 && (
        <Section title={`⚠️ ${S.mistakes[lang]}`}>
          <ul className="space-y-3">
            {lesson.mistakes.map((m, i) => (
              <li key={i} className="rounded-xl border border-line p-3">
                <p dir="ltr" lang="en" className="text-start">
                  <span className="text-rose-600 line-through decoration-2">✗ {m.wrong}</span>
                </p>
                <p dir="ltr" lang="en" className="text-start font-semibold text-emerald-700 dark:text-emerald-400">
                  ✓ {m.right}
                </p>
                <p className="mt-1 text-sm leading-7 text-muted">{inline(m.why)}</p>
                <ArabicHint text={m.hint} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

/* ------------------------------ 2. Vocabulary ------------------------------ */

export function VocabularyStep({ lesson }: { lesson: Lesson }) {
  const { arabicVisible } = useLessonLang();
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {lesson.vocabulary.map((v) => (
        <li key={v.word} className="card flex gap-3">
          <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-canvas text-4xl" aria-hidden>
            {v.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={v.image} alt="" className="size-full object-cover" loading="lazy" />
            ) : (
              v.emoji
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2" dir="ltr">
              <span lang="en" className="text-lg font-bold">
                {v.word}
              </span>
              {v.ipa && (
                <span lang="en" className="font-mono text-xs text-muted">
                  {v.ipa}
                </span>
              )}
              <span className="ms-auto flex gap-1">
                <SpeakButton text={v.word} audio={v.audio} size="sm" />
                <SpeakButton text={v.word} slow size="sm" />
              </span>
            </div>
            {arabicVisible && (
              <p lang="ar" dir="rtl" className="font-semibold text-brand-700 dark:text-brand-300">
                {v.ar}
              </p>
            )}
            <div className="mt-2 flex items-start gap-2 text-sm">
              <SpeakButton text={v.example.en} size="sm" />
              <div>
                <p lang="en" dir="ltr" className="text-start">
                  {v.example.en}
                </p>
                {arabicVisible && (
                  <p lang="ar" dir="rtl" className="text-muted">
                    {v.example.ar}
                  </p>
                )}
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------ 3. Listening ------------------------------ */

export function ListeningStep({ lesson }: { lesson: Lesson }) {
  const { lang, arabicVisible } = useLessonLang();
  const settings = useProgress((p) => p.settings);
  const l = lesson.listening;
  const [showText, setShowText] = useState(false);
  const [active, setActive] = useState(-1);
  const [plays, setPlays] = useState(0);
  const [cancel, setCancel] = useState<(() => void) | null>(null);
  const cancelRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    cancelRef.current = cancel;
  }, [cancel]);

  // Stop audio only when leaving the step.
  useEffect(() => () => cancelRef.current?.(), []);

  function play(slow = false) {
    cancel?.();
    const stopFn = speakSequence(
      l.lines.map((x) => ({ text: x.en, audio: x.audio })),
      {
        rate: slow ? 0.65 : settings.rate,
        voice: settings.voice,
        onLine: setActive,
        onDone: () => {
          setPlays((n) => n + 1);
          setCancel(null);
        },
      },
    );
    setCancel(() => stopFn);
  }

  // The roadmap's 3-pass method: no text -> with text -> no text.
  const passGuide =
    lang === "ar"
      ? ["الاستماع 1: استمع دون نص وحاول فهم الفكرة العامة.", "الاستماع 2: أظهر النص واستمع مع القراءة.", "الاستماع 3: أخفِ النص واستمع مرة أخيرة.", "ممتاز! الآن أجب عن الأسئلة."]
      : ["Pass 1: listen without the text for the main idea.", "Pass 2: show the transcript and follow along.", "Pass 3: hide the text and listen once more.", "Great! Now answer the questions."];

  return (
    <div className="space-y-4">
      <Section title={`🎧 ${l.title}`}>
        <Rich text={l.intro} />
        <ArabicHint text={l.hint} />
        <p className="mt-3 rounded-xl bg-brand-50 p-3 text-sm font-medium text-brand-900 dark:bg-brand-900/30 dark:text-brand-100">
          {passGuide[Math.min(plays, 3)]}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {cancel ? (
            <button className="btn-primary" onClick={() => cancel()}>
              ■ {S.stop[lang]}
            </button>
          ) : (
            <>
              <button className="btn-primary" onClick={() => play()}>
                ▶ {S.playAll[lang]}
              </button>
              <button className="btn-ghost" onClick={() => play(true)}>
                🐢 {S.slow[lang]}
              </button>
            </>
          )}
          <button className="btn-ghost" onClick={() => setShowText((s) => !s)} aria-pressed={showText}>
            {showText ? S.hideText[lang] : S.showText[lang]}
          </button>
          <span className="chip ms-auto">🔁 {plays}</span>
        </div>

        <ol className="mt-4 space-y-2">
          {l.lines.map((line, i) => (
            <li
              key={i}
              className={`flex items-start gap-3 rounded-xl p-2 transition ${active === i ? "bg-brand-50 ring-2 ring-brand-400 dark:bg-brand-900/30" : ""}`}
            >
              <SpeakButton text={line.en} audio={line.audio} size="sm" />
              <div className="min-w-0 flex-1">
                <p dir="ltr" lang="en" className="text-start">
                  <strong>{line.speaker}: </strong>
                  {showText ? line.en : <span className="select-none tracking-widest text-muted">••• ••• •••</span>}
                </p>
                {showText && arabicVisible && (
                  <p lang="ar" dir="rtl" className="text-sm text-muted">
                    {line.ar}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title={S.questions[lang]}>
        <ExerciseSet items={l.questions} />
      </Section>
    </div>
  );
}

/* ------------------------------ 4. Reading ------------------------------ */

export function ReadingStep({ lesson }: { lesson: Lesson }) {
  const { lang, arabicVisible } = useLessonLang();
  const r = lesson.reading;
  const [open, setOpen] = useState<Set<number>>(new Set());
  return (
    <div className="space-y-4">
      <Section title={`📖 ${r.title}`}>
        <Rich text={r.intro} className="mb-3 text-sm text-muted" />
        {arabicVisible && <p className="mb-3 text-xs text-muted">{S.tapTranslate[lang]}</p>}
        <div className="space-y-3">
          {r.paragraphs.map((p, i) => (
            <div key={i} className="flex items-start gap-3">
              <SpeakButton text={p.en} audio={p.audio} size="sm" />
              <button
                type="button"
                className="flex-1 rounded-xl p-2 text-start hover:bg-canvas"
                onClick={() =>
                  setOpen((s) => {
                    const n = new Set(s);
                    if (n.has(i)) n.delete(i);
                    else n.add(i);
                    return n;
                  })
                }
                aria-expanded={open.has(i)}
              >
                <p lang="en" dir="ltr" className="text-start text-[1.05rem] leading-8">
                  {p.en}
                </p>
                {arabicVisible && open.has(i) && (
                  <p lang="ar" dir="rtl" className="mt-1 text-sm leading-7 text-muted">
                    {p.ar}
                  </p>
                )}
              </button>
            </div>
          ))}
        </div>
      </Section>
      <Section title={S.questions[lang]}>
        <ExerciseSet items={r.questions} />
      </Section>
    </div>
  );
}

/* ------------------------------ 6. Speaking + shadowing ------------------------------ */

export function SpeakingStep({ lesson, onActivity }: { lesson: Lesson; onActivity?: () => void }) {
  const { lang } = useLessonLang();
  const sp = lesson.speaking;
  const sh = lesson.shadowing;
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [reps, setReps] = useState<Record<number, number>>({});

  return (
    <div className="space-y-4">
      <Section title={lang === "ar" ? "🎤 المحادثة: أجب بصوت عالٍ" : "🎤 Speaking: answer out loud"}>
        <Rich text={sp.intro} />
        <ArabicHint text={sp.hint} />
        <ol className="mt-4 space-y-4">
          {sp.prompts.map((p, i) => (
            <li key={i} className="rounded-xl border border-line p-3">
              <ExampleRow ex={p.question} />
              {shown.has(i) ? (
                <div className="mt-3 space-y-2">
                  <ExampleRow ex={p.model} />
                  <RecordCompare target={p.model.en} onDone={onActivity} />
                </div>
              ) : (
                <button className="btn-ghost mt-3" onClick={() => setShown((s) => new Set(s).add(i))}>
                  {S.showModel[lang]}
                </button>
              )}
            </li>
          ))}
        </ol>
      </Section>

      <Section title={`💬 ${S.phrases[lang]}`}>
        <div className="space-y-2">
          {sp.phrases.map((ph, i) => (
            <ExampleRow key={i} ex={ph} />
          ))}
        </div>
      </Section>

      <Section title={lang === "ar" ? "🔁 تمرين الظل (Shadowing)" : "🔁 Shadowing"}>
        <Rich text={sh.intro} />
        <ArabicHint text={sh.hint} />
        <ol className="mt-4 space-y-4">
          {sh.lines.map((line, i) => (
            <li key={i} className="space-y-2 rounded-xl border border-line p-3">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <ExampleRow ex={line} />
                </div>
                <SpeakButton text={line.en} slow size="sm" />
              </div>
              <RecordCompare target={line.en} audio={line.audio} onDone={onActivity} />
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted">{S.repeats[lang]}:</span>
                {Array.from({ length: 5 }, (_, k) => (
                  <button
                    key={k}
                    type="button"
                    aria-label={`${k + 1}`}
                    onClick={() => setReps((r) => ({ ...r, [i]: (r[i] ?? 0) === k + 1 ? k : k + 1 }))}
                    className={`size-6 rounded-full border-2 ${
                      (reps[i] ?? 0) > k ? "border-emerald-500 bg-emerald-500" : "border-line"
                    }`}
                  />
                ))}
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}

/* ------------------------------ 7. Writing ------------------------------ */

export function WritingStep({ lesson }: { lesson: Lesson }) {
  const { lang } = useLessonLang();
  const w = lesson.writing;
  const storageKey = `english-path:writing:${lesson.level}/${lesson.slug}`;
  const [text, setText] = useState("");
  const [checks, setChecks] = useState<boolean[]>(() => w.checklist.map(() => false));
  const [showModel, setShowModel] = useState(false);

  useEffect(() => {
    setText(localStorage.getItem(storageKey) ?? "");
  }, [storageKey]);

  const count = text.split(/[.!?]+/).filter((s) => s.trim().split(/\s+/).length >= 2).length;

  return (
    <div className="space-y-4">
      <Section title={lang === "ar" ? "✍️ الكتابة" : "✍️ Writing"}>
        <Rich text={w.task} />
        <ArabicHint text={w.hint} />
        <textarea
          lang="en"
          dir="ltr"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            localStorage.setItem(storageKey, e.target.value);
          }}
          rows={7}
          placeholder={S.yourText[lang]}
          spellCheck
          className="mt-4 w-full rounded-xl border-2 border-line bg-surface p-3 text-base leading-7 outline-none focus:border-brand-500"
        />
        <div className="mt-1 flex justify-between text-xs text-muted">
          <span>{S.saved[lang]}</span>
          <span className={count >= w.minSentences ? "font-bold text-emerald-600" : ""} dir="ltr">
            {count} / {w.minSentences} {S.sentences[lang]}
          </span>
        </div>
      </Section>
      <Section title={`✅ ${S.checklist[lang]}`}>
        <ul className="space-y-2">
          {w.checklist.map((c, i) => (
            <li key={i}>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg p-1">
                <input
                  type="checkbox"
                  className="mt-1.5 size-4 accent-brand-600"
                  checked={checks[i]}
                  onChange={() => setChecks((cs) => cs.map((v, j) => (j === i ? !v : v)))}
                />
                <span className="leading-7">{inline(c)}</span>
              </label>
            </li>
          ))}
        </ul>
        <button className="btn-ghost mt-3" onClick={() => setShowModel((s) => !s)}>
          {S.modelText[lang]}
        </button>
        {showModel && (
          <div className="mt-3 space-y-2">
            {w.model.map((m, i) => (
              <ExampleRow key={i} ex={m} />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
