"use client";

import { useEffect, useState } from "react";

/** Asks the service worker to cache every lesson page of a level for offline use. */
export function OfflineDownload({ urls, levelId }: { urls: string[]; levelId: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "unsupported">("idle");
  const storageKey = `english-path:offline:${levelId}`;

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") setState("unsupported");
    else if (localStorage.getItem(storageKey)) setState("done");
  }, [storageKey]);

  async function download() {
    setState("busy");
    const reg = await navigator.serviceWorker.ready;
    const channel = new MessageChannel();
    channel.port1.onmessage = (e) => {
      if (e.data?.ok) localStorage.setItem(storageKey, new Date().toISOString());
      setState(e.data?.ok ? "done" : "idle");
    };
    reg.active?.postMessage({ type: "CACHE_URLS", urls: [`/levels/${levelId}`, ...urls] }, [channel.port2]);
  }

  if (state === "unsupported" || urls.length === 0) return null;
  return (
    <button className="btn-ghost" onClick={download} disabled={state === "busy"}>
      {state === "busy" ? "⏳ جارٍ التنزيل…" : state === "done" ? "✓ متاح دون إنترنت (تحديث)" : `⬇️ تنزيل ${urls.length} دروس`}
    </button>
  );
}
