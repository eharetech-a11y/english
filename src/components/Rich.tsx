"use client";

import { Fragment, type ReactNode } from "react";
import { speak } from "@/lib/tts";

/**
 * Renders light inline markup safely (no HTML injection):
 *   **bold**  and  `english`  (an LTR chip you can tap to hear).
 * Line breaks become paragraphs.
 */
export function Rich({ text, className }: { text: string; className?: string }) {
  const paragraphs = text.split(/\n{2,}/);
  return (
    <div className={className}>
      {paragraphs.map((p, i) => (
        <p key={i} className="leading-8 [&:not(:first-child)]:mt-3">
          {p.split("\n").map((line, j) => (
            <Fragment key={j}>
              {j > 0 && <br />}
              {inline(line)}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}

export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) {
      out.push(<strong key={k++}>{inline(tok.slice(2, -2))}</strong>);
    } else {
      const en = tok.slice(1, -1);
      out.push(
        <bdi
          key={k++}
          lang="en"
          dir="ltr"
          className="en-chip cursor-pointer"
          role="button"
          tabIndex={0}
          title="اضغط للاستماع"
          onClick={() => speak(en)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && speak(en)}
        >
          {en}
        </bdi>,
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
