"use client";

/**
 * Pronunciation audio.
 * 1. If an item has a pre-recorded file (/audio/...), play it. The service worker caches it.
 * 2. Otherwise use the browser's built-in text-to-speech (works offline on most devices).
 */

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === "undefined") return [];
  const v = speechSynthesis.getVoices();
  if (v.length) cachedVoices = v;
  return cachedVoices;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

export function ttsSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function englishVoices(): SpeechSynthesisVoice[] {
  return loadVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
}

function pickVoice(preferred?: string): SpeechSynthesisVoice | undefined {
  const voices = englishVoices();
  if (preferred) {
    const match = voices.find((v) => v.voiceURI === preferred);
    if (match) return match;
  }
  return (
    voices.find((v) => v.lang === "en-US" && /natural|neural|google|samantha/i.test(v.name)) ??
    voices.find((v) => v.lang === "en-US") ??
    voices.find((v) => v.lang === "en-GB") ??
    voices[0]
  );
}

let currentAudio: HTMLAudioElement | null = null;

export function stopSpeaking() {
  if (ttsSupported()) speechSynthesis.cancel();
  currentAudio?.pause();
  currentAudio = null;
}

export function speak(
  text: string,
  opts: { rate?: number; voice?: string; audio?: string; onEnd?: () => void } = {},
): void {
  stopSpeaking();
  if (opts.audio) {
    const a = new Audio(opts.audio);
    a.playbackRate = opts.rate ?? 1;
    a.onended = () => opts.onEnd?.();
    a.onerror = () => speak(text, { ...opts, audio: undefined });
    currentAudio = a;
    void a.play().catch(() => speak(text, { ...opts, audio: undefined }));
    return;
  }
  if (!ttsSupported()) {
    opts.onEnd?.();
    return;
  }
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(opts.voice);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? "en-US";
  u.rate = opts.rate ?? 0.9;
  u.onend = () => opts.onEnd?.();
  u.onerror = () => opts.onEnd?.();
  speechSynthesis.speak(u);
}

/** Speaks lines one after another (dialogues). Returns a cancel function. */
export function speakSequence(
  lines: { text: string; audio?: string }[],
  opts: { rate?: number; voice?: string; onLine?: (i: number) => void; onDone?: () => void } = {},
): () => void {
  let cancelled = false;
  const next = (i: number) => {
    if (cancelled) return;
    if (i >= lines.length) {
      opts.onLine?.(-1);
      opts.onDone?.();
      return;
    }
    opts.onLine?.(i);
    speak(lines[i].text, {
      rate: opts.rate,
      voice: opts.voice,
      audio: lines[i].audio,
      onEnd: () => setTimeout(() => next(i + 1), 350),
    });
  };
  next(0);
  return () => {
    cancelled = true;
    stopSpeaking();
    opts.onLine?.(-1);
  };
}
