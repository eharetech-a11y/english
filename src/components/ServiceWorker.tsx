"use client";

import { useEffect, useState } from "react";

/** Registers /sw.js in production and shows a small banner when offline or when an update is ready. */
export function ServiceWorker() {
  const [offline, setOffline] = useState(false);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).then((reg) => {
        if (reg.waiting) setWaiting(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const sw = reg.installing;
          sw?.addEventListener("statechange", () => {
            if (sw.state === "installed" && navigator.serviceWorker.controller) setWaiting(sw);
          });
        });
      });
      // Reload only when an *updated* worker takes over (not on the very first install).
      const hadController = !!navigator.serviceWorker.controller;
      let reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (reloaded || !hadController) return;
        reloaded = true;
        window.location.reload();
      });
    }
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (waiting) {
    return (
      <div className="fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-ink p-3 text-sm text-canvas shadow-lg md:bottom-4">
        <span className="flex-1">يتوفر تحديث جديد للتطبيق.</span>
        <button className="btn-primary min-h-9" onClick={() => waiting.postMessage({ type: "SKIP_WAITING" })}>
          تحديث
        </button>
      </div>
    );
  }
  if (offline) {
    return (
      <div role="status" className="bg-amber-100 px-4 py-1.5 text-center text-xs font-medium text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
        أنت غير متصل بالإنترنت — الدروس المحفوظة وتقدّمك يعملان بشكل طبيعي.
      </div>
    );
  }
  return null;
}
