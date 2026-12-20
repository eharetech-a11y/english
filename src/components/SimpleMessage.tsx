"use client";

import Link from "next/link";
import { tr, useUiLang } from "@/lib/i18n";

/** Used by the 404 and offline pages; follows the page language. */
export function SimpleMessage({ kind }: { kind: "offline" | "notfound" }) {
  const lang = useUiLang();
  const offline = kind === "offline";
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">
        {offline ? tr(lang, "أنت غير متصل بالإنترنت", "You're offline") : tr(lang, "الصفحة غير موجودة", "Page not found")}
      </h1>
      <p className="mt-2 leading-7 text-muted">
        {offline
          ? tr(
              lang,
              "هذه الصفحة لم تُحفظ بعد على جهازك. الدروس التي فتحتها أو نزّلتها تعمل دون إنترنت، وكذلك المراجعة وتقدّمك.",
              "This page isn't saved on your device yet. Lessons you opened or downloaded work offline, and so do review and your progress.",
            )
          : tr(lang, "ربما لم يُنشر هذا الدرس بعد.", "This lesson may not be published yet.")}
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/" className="btn-primary">
          {tr(lang, "الرئيسية", "Home")}
        </Link>
        <Link href={offline ? "/review" : "/levels"} className="btn-ghost">
          {offline ? tr(lang, "المراجعة", "Review") : tr(lang, "المستويات", "Levels")}
        </Link>
      </div>
    </div>
  );
}
