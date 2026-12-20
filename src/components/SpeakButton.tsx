"use client";

import { useEffect, useState } from "react";
import { speak, stopSpeaking } from "@/lib/tts";
import { useProgress } from "@/lib/progress/store";

export function SpeakButton({
  text,
  audio,
  slow = false,
  size = "md",
  label,
}: {
  text: string;
  audio?: string;
  slow?: boolean;
  size?: "sm" | "md";
  label?: string;
}) {
  const settings = useProgress((p) => p.settings);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  function play() {
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    speak(text, {
      audio,
      voice: settings.voice,
      rate: slow ? 0.6 : settings.rate,
      onEnd: () => setPlaying(false),
    });
  }

  const dim = size === "sm" ? "size-8 text-sm" : "size-10 text-base";
  return (
    <button
      type="button"
      onClick={play}
      className={`${dim} grid shrink-0 place-items-center rounded-full border border-line bg-surface transition hover:border-brand-400 hover:text-brand-600 ${
        playing ? "border-brand-500 text-brand-600 ring-4 ring-brand-500/15" : "text-muted"
      }`}
      aria-label={label ?? `استمع: ${text}`}
      title={slow ? "استمع ببطء" : "استمع"}
    >
      <span aria-hidden>{playing ? "■" : slow ? "🐢" : "🔊"}</span>
    </button>
  );
}
