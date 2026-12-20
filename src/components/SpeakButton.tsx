"use client";

import { useEffect, useState } from "react";
import { speak, stopSpeaking } from "@/lib/tts";
import { useProgress } from "@/lib/progress/store";
import { tr, useLang } from "@/lib/i18n";
import { IconStop, IconTurtle, IconVolume } from "./Icons";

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
  const lang = useLang();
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

  const dim = size === "sm" ? "size-8" : "size-10";
  const icon = size === "sm" ? 16 : 18;
  return (
    <button
      type="button"
      onClick={play}
      className={`${dim} grid shrink-0 place-items-center rounded-full transition ${
        playing ? "bg-brand-500 text-white" : "bg-brand-50 text-brand-600 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300"
      }`}
      aria-label={label ?? `${slow ? tr(lang, "استمع ببطء", "Listen slowly") : tr(lang, "استمع", "Listen")}: ${text}`}
    >
      {playing ? <IconStop size={icon - 4} /> : slow ? <IconTurtle size={icon} /> : <IconVolume size={icon} />}
    </button>
  );
}
