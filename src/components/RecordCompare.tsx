"use client";

import { useEffect, useRef, useState } from "react";
import { speak, stopSpeaking } from "@/lib/tts";
import { useProgress } from "@/lib/progress/store";
import { useLessonLang } from "./lesson/LessonLang";
import { IconMic, IconPlay, IconStop, IconVolume } from "./Icons";

/* Minimal typings for the Web Speech recognition API (not in TS's DOM lib everywhere). */
interface RecognitionResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}
interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}

function getRecognition(): Recognition | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9' ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

/** Word-level comparison: which target words were recognised in what the learner said. */
export function compareWords(target: string, said: string) {
  const heard = words(said);
  const pool = [...heard];
  const result = words(target).map((w) => {
    const idx = pool.indexOf(w);
    if (idx >= 0) pool.splice(idx, 1);
    return { word: w, ok: idx >= 0 };
  });
  const score = result.length ? result.filter((r) => r.ok).length / result.length : 0;
  return { result, score };
}

const L = {
  record: { ar: "سجّل صوتك", en: "Record" },
  stop: { ar: "إيقاف", en: "Stop" },
  model: { ar: "النموذج", en: "Model" },
  mine: { ar: "صوتي", en: "Mine" },
  compare: { ar: "قارن (النموذج ثم صوتك)", en: "Compare (model, then you)" },
  heard: { ar: "ما فهمه التطبيق:", en: "What we heard:" },
  noMic: {
    ar: "لا يمكن الوصول إلى الميكروفون. اسمح بالوصول من إعدادات المتصفح (يتطلب HTTPS).",
    en: "Microphone unavailable. Allow access in your browser settings (requires HTTPS).",
  },
  noRec: {
    ar: "متصفحك لا يدعم التسجيل. جرّب Chrome أو Safari حديثًا.",
    en: "Recording is not supported in this browser. Try a recent Chrome or Safari.",
  },
  recording: { ar: "جارٍ التسجيل… تكلّم الآن", en: "Recording… speak now" },
} as const;

export function RecordCompare({ target, audio, onDone }: { target: string; audio?: string; onDone?: () => void }) {
  const { lang } = useLessonLang();
  const settings = useProgress((p) => p.settings);
  const [state, setState] = useState<"idle" | "recording" | "ready" | "error">("idle");
  const [error, setError] = useState<string>("");
  const [url, setUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const recognition = useRef<Recognition | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);

  useEffect(
    () => () => {
      recorder.current?.stream.getTracks().forEach((tr) => tr.stop());
      recognition.current?.stop();
      if (url) URL.revokeObjectURL(url);
      stopSpeaking();
    },
    [url],
  );

  async function start() {
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError(L.noRec[lang]);
      setState("error");
      return;
    }
    try {
      stopSpeaking();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        setUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(blob);
        });
        setState("ready");
        onDone?.();
      };
      recorder.current = rec;
      setTranscript("");
      rec.start();
      setState("recording");

      // Optional speech recognition for a word-by-word score.
      const r = getRecognition();
      if (r) {
        r.lang = "en-US";
        r.interimResults = true;
        r.continuous = true;
        r.onresult = (e) => {
          let text = "";
          for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript + " ";
          setTranscript(text.trim());
        };
        r.onerror = () => {};
        try {
          r.start();
          recognition.current = r;
        } catch {
          recognition.current = null;
        }
      }
    } catch {
      setError(L.noMic[lang]);
      setState("error");
    }
  }

  function stop() {
    recorder.current?.stop();
    recognition.current?.stop();
  }

  function playMine(after?: () => void) {
    if (!url) return;
    const a = new Audio(url);
    player.current = a;
    a.onended = () => after?.();
    void a.play();
  }

  function compare() {
    speak(target, { audio, voice: settings.voice, rate: settings.rate, onEnd: () => setTimeout(() => playMine(), 400) });
  }

  const cmp = transcript ? compareWords(target, transcript) : null;

  return (
    <div className="rounded-xl bg-soft p-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn-ghost min-h-10"
          onClick={() => speak(target, { audio, voice: settings.voice, rate: settings.rate })}
        >
          <IconVolume size={16} /> {L.model[lang]}
        </button>
        {state !== "recording" ? (
          <button type="button" className="btn min-h-10 bg-accent-500 text-white hover:bg-accent-600" onClick={start}>
            <IconMic size={16} /> {L.record[lang]}
          </button>
        ) : (
          <button type="button" className="btn min-h-10 animate-pulse bg-accent-500 text-white" onClick={stop}>
            <IconStop size={14} /> {L.stop[lang]}
          </button>
        )}
        {state === "ready" && (
          <>
            <button type="button" className="btn-ghost min-h-10" onClick={() => playMine()}>
              <IconPlay size={14} /> {L.mine[lang]}
            </button>
            <button type="button" className="btn-primary min-h-10" onClick={compare}>
              {L.compare[lang]}
            </button>
          </>
        )}
      </div>
      {state === "recording" && <p className="mt-2 text-sm font-medium text-accent-600">{L.recording[lang]}</p>}
      {state === "error" && <p className="mt-2 text-sm text-accent-600">{error}</p>}
      {cmp && state !== "recording" && (
        <div className="mt-3 text-sm">
          <p className="text-muted">
            {L.heard[lang]} <bdi lang="en">“{transcript}”</bdi>
          </p>
          <p dir="ltr" lang="en" className="mt-2 flex flex-wrap gap-1.5 text-base">
            {cmp.result.map((r, i) => (
              <span
                key={i}
                className={`rounded-md px-1.5 py-0.5 font-semibold ${
                  r.ok
                    ? "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200"
                    : "bg-accent-100 text-accent-600 dark:bg-accent-500/20 dark:text-accent-100"
                }`}
              >
                {r.word}
              </span>
            ))}
            <span className="ms-auto font-bold">{Math.round(cmp.score * 100)}%</span>
          </p>
        </div>
      )}
      {state === "ready" && !cmp && (
        <p className="mt-2 text-xs text-muted">
          {lang === "ar" ? "استمع إلى المقارنة وانتبه للأصوات والنبرة." : "Listen to the comparison: notice sounds and intonation."}
        </p>
      )}
    </div>
  );
}
