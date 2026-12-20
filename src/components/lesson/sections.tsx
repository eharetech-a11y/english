"use client";

import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@/lib/content/types";
import { speakSequence } from "@/lib/tts";
import { useProgress } from "@/lib/progress/store";
import { tr } from "@/lib/i18n";
import { ExampleRow } from "../Example";
import { Rich, inline } from "../Rich";
import { SpeakButton } from "../SpeakButton";
import { RecordCompare } from "../RecordCompare";
import { ExerciseSet } from "../exercises/ExerciseSet";
import { IconBulb, IconCheck, IconPlay, IconStop, IconTurtle, IconX } from "../Icons";
import { useLessonLang } from "./LessonLang";

function Section({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="card">
      {title && <h3 className="section-title mb-4">{title}</h3>}
      {children}
    </section>
  );
}

function Tip({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 flex gap-2.5 rounded-xl bg-brand-50 p-3 text-sm leading-7 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
      <IconBulb size={18} className="mt-1 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

/* ------------------------------ 1. Explanation ------------------------------ */

export function ExplanationStep({ lesson }: { lesson: Lesson }) {
  const { lang } = useLessonLang();
  const g = lesson.grammar;
  return (
    <div className="space-y-4">
      <Section>
        <Rich text={g.intro} className="text-[1.05rem]" />
      </Section>

      {g.steps.map((step, i) => (
        <Section key={i}>
          <div className="mb-3 flex items-center gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-500 text-xs font-bold text-white">{i + 1}</span>
            <h3 className="section-title">{inline(step.title)}</h3>
          </div>
          <Rich text={step.body} />
          {step.table && (
            <div className="mt-4 overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-sm" dir="ltr" lang="en">
                <thead className="bg-soft">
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
          {step.tip && <Tip>{inline(step.tip)}</Tip>}
        </Section>
      ))}

      {lesson.pronunciation.length > 0 && (
        <Section title={tr(lang, "النطق", "Pronunciation")}>
          <div className="space-y-6">
            {lesson.pronunciation.map((p, i) => (
              <div key={i}>
                <h4 className="font-bold">
                  {inline(p.title)}{" "}
                  {p.sound && (
                    <bdi lang="en" dir="ltr" className="font-mono text-sm font-medium text-accent-500">
                      {p.sound}
                    </bdi>
                  )}
                </h4>
                <Rich text={p.body} className="mt-1 text-[0.95rem] text-muted" />
                <div className="mt-3 space-y-2">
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
        <Section title={tr(lang, "أخطاء شائعة", "Common mistakes")}>
          <ul className="divide-y divide-line">
            {lesson.mistakes.map((m, i) => (
              <li key={i} className="py-3 first:pt-0 last:pb-0">
                <p dir="ltr" lang="en" className="flex items-center gap-2 text-start text-muted line-through decoration-accent-500 decoration-2">
                  <IconX size={16} className="shrink-0 text-accent-500" /> {m.wrong}
                </p>
                <p dir="ltr" lang="en" className="mt-1 flex items-center gap-2 text-start font-semibold">
                  <IconCheck size={16} className="shrink-0 text-brand-500" /> {m.right}
                </p>
                <p className="mt-1 text-sm leading-7 text-muted">{inline(m.why)}</p>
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
        <li key={v.word} className="card flex gap-4 p-4">
          <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-soft text-3xl" aria-hidden>
            {v.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={v.image} alt="" className="size-full object-cover" loading="lazy" />
            ) : (
              v.emoji
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-2" dir="ltr">
              <div className="min-w-0 flex-1">
                <p lang="en" className="text-lg font-bold leading-tight">
                  {v.word}
                </p>
                {v.ipa && (
                  <p lang="en" className="font-mono text-xs text-muted">
                    {v.ipa}
                  </p>
                )}
              </div>
              <SpeakButton text={v.word} audio={v.audio} size="sm" />
              <SpeakButton text={v.word} slow size="sm" />
            </div>
            {arabicVisible && v.ar ? (
              <p lang="ar" dir="rtl" className="mt-1 font-semibold text-brand-600 dark:text-brand-300">
                {v.ar}
              </p>
            ) : v.definition ? (
              <p lang="en" dir="ltr" className="mt-1 text-start text-sm text-brand-600 dark:text-brand-300">
                {v.definition}
              </p>
            ) : null}
            <p lang="en" dir="ltr" className="mt-2 text-start text-sm">
              {v.example.en}
            </p>
            {arabicVisible && v.example.ar && (
              <p lang="ar" dir="rtl" className="text-sm text-muted">
                {v.example.ar}
              </p>
            )}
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
      ? ["الاستماع 1: دون نص، افهم الفكرة العامة.", "الاستماع 2: أظهر النص واستمع مع القراءة.", "الاستماع 3: أخفِ النص واستمع مرة أخيرة.", "ممتاز! أجب الآن عن الأسئلة."]
      : ["Pass 1: listen without the text for the main idea.", "Pass 2: show the transcript and follow along.", "Pass 3: hide the text and listen once more.", "Great! Now answer the questions."];

  return (
    <div className="space-y-4">
      <Section title={l.title}>
        <Rich text={l.intro} className="text-muted" />

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {cancel ? (
            <button className="btn-primary" onClick={() => cancel()}>
              <IconStop size={14} /> {tr(lang, "إيقاف", "Stop")}
            </button>
          ) : (
            <>
              <button className="btn-primary" onClick={() => play()}>
                <IconPlay size={14} /> {tr(lang, "تشغيل", "Play")}
              </button>
              <button className="btn-ghost" onClick={() => play(true)}>
                <IconTurtle size={16} /> {tr(lang, "بطيء", "Slow")}
              </button>
            </>
          )}
          <button className="btn-ghost" onClick={() => setShowText((s) => !s)} aria-pressed={showText}>
            {showText ? tr(lang, "إخفاء النص", "Hide text") : tr(lang, "إظهار النص", "Show text")}
          </button>
        </div>
        <p className="mt-3 text-sm font-medium text-brand-600 dark:text-brand-300">
          {passGuide[Math.min(plays, 3)]} <span className="text-muted">({plays}/3)</span>
        </p>

        <ol className="mt-4 space-y-1">
          {l.lines.map((line, i) => (
            <li key={i} className={`flex items-start gap-3 rounded-xl p-2 transition ${active === i ? "bg-brand-50 dark:bg-brand-500/15" : ""}`}>
              <SpeakButton text={line.en} audio={line.audio} size="sm" />
              <div className="min-w-0 flex-1">
                <p dir="ltr" lang="en" className="text-start leading-8">
                  <strong className="text-muted">{line.speaker}: </strong>
                  {showText ? line.en : <span className="select-none tracking-widest text-gray">••• ••• •••</span>}
                </p>
                {showText && arabicVisible && line.ar && (
                  <p lang="ar" dir="rtl" className="text-sm text-muted">
                    {line.ar}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title={tr(lang, "أسئلة الفهم", "Questions")}>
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
      <Section title={r.title}>
        <Rich text={r.intro} className="mb-4 text-sm text-muted" />
        <div className="space-y-2">
          {r.paragraphs.map((p, i) => (
            <div key={i} className="flex items-start gap-3">
              <SpeakButton text={p.en} audio={p.audio} size="sm" />
              {arabicVisible && p.ar ? (
                <button
                  type="button"
                  className="flex-1 rounded-xl px-2 py-1 text-start hover:bg-soft"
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
                  {open.has(i) && (
                    <p lang="ar" dir="rtl" className="mt-1 text-sm leading-7 text-muted">
                      {p.ar}
                    </p>
                  )}
                </button>
              ) : (
                <p lang="en" dir="ltr" className="flex-1 px-2 py-1 text-start text-[1.05rem] leading-8">
                  {p.en}
                </p>
              )}
            </div>
          ))}
        </div>
        {arabicVisible && <p className="mt-3 text-xs text-muted">اضغط على أي فقرة لإظهار الترجمة.</p>}
      </Section>
      <Section title={tr(lang, "أسئلة الفهم", "Questions")}>
        <ExerciseSet items={r.questions} />
      </Section>
    </div>
  );
}

/* ------------------------------ Speaking ------------------------------ */

export function SpeakingStep({ lesson, onActivity }: { lesson: Lesson; onActivity?: () => void }) {
  const { lang } = useLessonLang();
  const sp = lesson.speaking;
  const [shown, setShown] = useState<Set<number>>(new Set());

  return (
    <div className="space-y-4">
      <Section title={tr(lang, "المحادثة", "Speaking")}>
        <Rich text={sp.intro} className="text-muted" />
        <ol className="mt-4 space-y-3">
          {sp.prompts.map((p, i) => (
            <li key={i} className="space-y-2 rounded-xl border border-line p-3">
              <ExampleRow ex={p.question} />
              {shown.has(i) ? (
                <>
                  <ExampleRow ex={p.model} />
                  <RecordCompare target={p.model.en} onDone={onActivity} />
                </>
              ) : (
                <button className="btn-ghost w-full" onClick={() => setShown((s) => new Set(s).add(i))}>
                  {tr(lang, "أظهر إجابة نموذجية", "Show a model answer")}
                </button>
              )}
            </li>
          ))}
        </ol>
      </Section>

      <Section title={tr(lang, "عبارات مفيدة", "Useful phrases")}>
        <div className="space-y-2">
          {sp.phrases.map((ph, i) => (
            <ExampleRow key={i} ex={ph} />
          ))}
        </div>
      </Section>
    </div>
  );
}

/* ------------------------------ Shadowing ------------------------------ */

export function ShadowingStep({ lesson, onActivity }: { lesson: Lesson; onActivity?: () => void }) {
  const { lang } = useLessonLang();
  const sh = lesson.shadowing;
  const [reps, setReps] = useState<Record<number, number>>({});

  return (
    <div className="space-y-4">
      <Section title={tr(lang, "تمرين الظل (Shadowing)", "Shadowing")}>
        <Rich text={sh.intro} className="text-muted" />
        <ol className="mt-4 space-y-3">
          {sh.lines.map((line, i) => (
            <li key={i} className="space-y-2 rounded-xl border border-line p-3">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <ExampleRow ex={line} />
                </div>
                <SpeakButton text={line.en} slow size="sm" />
              </div>
              <RecordCompare target={line.en} audio={line.audio} onDone={onActivity} />
              <div className="flex items-center gap-2 text-xs text-muted">
                <span>{tr(lang, "التكرار", "Repeats")}</span>
                {Array.from({ length: 5 }, (_, k) => (
                  <button
                    key={k}
                    type="button"
                    aria-label={`${k + 1}`}
                    onClick={() => setReps((r) => ({ ...r, [i]: (r[i] ?? 0) === k + 1 ? k : k + 1 }))}
                    className={`size-5 rounded-full border-2 transition ${(reps[i] ?? 0) > k ? "border-brand-500 bg-brand-500" : "border-line"}`}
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
      <Section title={tr(lang, "الكتابة", "Writing")}>
        <Rich text={w.task} />
        <textarea
          lang="en"
          dir="ltr"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            localStorage.setItem(storageKey, e.target.value);
          }}
          rows={7}
          placeholder={tr(lang, "اكتب هنا بالإنجليزية…", "Write here…")}
          spellCheck
          className="mt-4 w-full rounded-xl border border-line bg-soft p-3 text-base leading-7 outline-none focus:border-brand-500"
        />
        <div className="mt-1 flex justify-between text-xs text-muted">
          <span>{tr(lang, "يُحفظ تلقائيًا", "Saved automatically")}</span>
          <span className={count >= w.minSentences ? "font-bold text-brand-500" : ""} dir="ltr">
            {count} / {w.minSentences} {tr(lang, "جمل", "sentences")}
          </span>
        </div>
      </Section>
      <Section title={tr(lang, "راجع نصّك", "Checklist")}>
        <ul className="space-y-1">
          {w.checklist.map((c, i) => (
            <li key={i}>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg p-1">
                <input
                  type="checkbox"
                  className="mt-1.5 size-4 accent-brand-500"
                  checked={checks[i]}
                  onChange={() => setChecks((cs) => cs.map((v, j) => (j === i ? !v : v)))}
                />
                <span className="leading-7">{inline(c)}</span>
              </label>
            </li>
          ))}
        </ul>
        <button className="btn-ghost mt-4" onClick={() => setShowModel((s) => !s)}>
          {showModel ? tr(lang, "إخفاء النص النموذجي", "Hide model text") : tr(lang, "عرض نص نموذجي", "Show model text")}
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
