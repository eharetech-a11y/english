"use client";

import { useEffect, useRef, useState } from "react";
import {
  applyRemote,
  exportProgress,
  getProgress,
  importProgress,
  resetProgress,
  updateSettings,
  useProgress,
} from "@/lib/progress/store";
import { englishVoices, speak } from "@/lib/tts";
import { tr, useUiLang } from "@/lib/i18n";
import { SYNC_ENABLED, createSyncCode, getSyncCode, pullProgress, pushProgress, setSyncCode } from "@/lib/progress/sync";

export function Settings() {
  const lang = useUiLang();
  const settings = useProgress((p) => p.settings);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const load = () => setVoices(englishVoices());
    load();
    if (typeof speechSynthesis !== "undefined") speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      if (typeof speechSynthesis !== "undefined") speechSynthesis.removeEventListener("voiceschanged", load);
    };
  }, []);

  function download() {
    const blob = new Blob([exportProgress()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `english-path-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <section className="card space-y-4">
        <h2 className="section-title">{tr(lang, "الإعدادات", "Settings")}</h2>
        <div>
          <label htmlFor="voice" className="mb-1 block text-sm font-semibold">
            {tr(lang, "صوت النطق", "Voice")}
          </label>
          <div className="flex gap-2">
            <select
              id="voice"
              className="min-h-11 flex-1 rounded-xl border border-line bg-surface px-3"
              value={settings.voice ?? ""}
              onChange={(e) => updateSettings({ voice: e.target.value || undefined })}
              dir="ltr"
            >
              <option value="">Auto</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            <button className="btn-ghost" onClick={() => speak("Hello! Nice to meet you.", { voice: settings.voice, rate: settings.rate })}>
              {tr(lang, "تجربة", "Test")}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="rate" className="mb-1 block text-sm font-semibold">
            {tr(lang, "سرعة النطق", "Speech speed")}: <span dir="ltr">{settings.rate.toFixed(2)}×</span>
          </label>
          <input
            id="rate"
            type="range"
            min={0.5}
            max={1.2}
            step={0.05}
            value={settings.rate}
            onChange={(e) => updateSettings({ rate: Number(e.target.value) })}
            className="w-full accent-brand-500"
          />
        </div>
        <div>
          <label htmlFor="goal" className="mb-1 block text-sm font-semibold">
            {tr(lang, "الهدف اليومي (عدد الأنشطة)", "Daily goal (activities)")}
          </label>
          <input
            id="goal"
            type="number"
            min={1}
            max={100}
            value={settings.dailyGoal}
            onChange={(e) => updateSettings({ dailyGoal: Math.max(1, Number(e.target.value) || 1) })}
            className="min-h-11 w-28 rounded-xl border border-line bg-surface px-3"
          />
        </div>
      </section>

      {SYNC_ENABLED && <SyncPanel onMessage={setMsg} lang={lang} />}

      <section className="card space-y-3">
        <h2 className="section-title">{tr(lang, "بياناتك", "Your data")}</h2>
        <p className="text-sm leading-7 text-muted">
          {tr(
            lang,
            "يُحفظ تقدّمك على هذا الجهاز ويعمل دون إنترنت. صدّر نسخة احتياطية أو انقلها إلى جهاز آخر.",
            "Your progress is saved on this device and works offline. Export a backup or move it to another device.",
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={download}>
            {tr(lang, "تصدير", "Export")}
          </button>
          <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
            {tr(lang, "استيراد", "Import")}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                importProgress(await file.text());
                setMsg(tr(lang, "تم استيراد التقدّم ودمجه.", "Progress imported and merged."));
              } catch {
                setMsg(tr(lang, "الملف غير صالح.", "Invalid file."));
              }
              e.target.value = "";
            }}
          />
          <button
            className="btn text-accent-600 hover:bg-accent-50 dark:text-accent-500 dark:hover:bg-accent-500/15"
            onClick={() => {
              if (confirm(tr(lang, "حذف كل التقدّم على هذا الجهاز؟ لا يمكن التراجع.", "Delete all progress on this device? This cannot be undone."))) resetProgress();
            }}
          >
            {tr(lang, "حذف التقدّم", "Reset progress")}
          </button>
        </div>
        {msg && (
          <p role="status" className="text-sm font-medium text-brand-600 dark:text-brand-300">
            {msg}
          </p>
        )}
      </section>
    </>
  );
}

function SyncPanel({ onMessage, lang }: { onMessage: (m: string) => void; lang: "ar" | "en" }) {
  const [code, setCode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => setCode(getSyncCode()), []);

  async function enable() {
    setBusy(true);
    const c = createSyncCode();
    setCode(c);
    const ok = await pushProgress(c, getProgress());
    onMessage(ok ? tr(lang, "تم تفعيل المزامنة. احتفظ بالرمز في مكان آمن.", "Sync is on. Keep this code somewhere safe.") : tr(lang, "تعذّر الاتصال بالخادم.", "Could not reach the server."));
    setBusy(false);
  }

  async function link() {
    const c = input.trim().toLowerCase();
    if (!/^[a-f0-9]{32}$/.test(c)) return onMessage(tr(lang, "الرمز غير صحيح.", "Invalid code."));
    setBusy(true);
    try {
      const remote = await pullProgress(c);
      setSyncCode(c);
      setCode(c);
      if (remote) applyRemote(remote);
      await pushProgress(c, getProgress());
      onMessage(tr(lang, "تم ربط هذا الجهاز ودمج التقدّم.", "Device linked and progress merged."));
    } catch {
      onMessage(tr(lang, "تعذّرت المزامنة. تحقّق من الاتصال.", "Sync failed. Check your connection."));
    }
    setBusy(false);
  }

  return (
    <section className="card space-y-3">
      <h2 className="section-title">{tr(lang, "المزامنة بين الأجهزة", "Sync across devices")}</h2>
      {code ? (
        <>
          <p className="text-sm text-muted">{tr(lang, "رمز المزامنة (أدخله على جهاز آخر). لا تشاركه مع أحد:", "Your sync code (enter it on another device). Keep it private:")}</p>
          <code className="block select-all break-all rounded-xl bg-soft p-3 text-sm" dir="ltr">
            {code}
          </code>
          <button
            className="btn-ghost"
            onClick={() => {
              setSyncCode(null);
              setCode(null);
            }}
          >
            {tr(lang, "إيقاف المزامنة على هذا الجهاز", "Stop syncing on this device")}
          </button>
        </>
      ) : (
        <>
          <button className="btn-primary" onClick={enable} disabled={busy}>
            {tr(lang, "تفعيل المزامنة", "Turn on sync")}
          </button>
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tr(lang, "لديك رمز؟ ألصقه هنا", "Have a code? Paste it here")}
              className="min-h-11 flex-1 rounded-xl border border-line bg-surface px-3"
              dir="ltr"
            />
            <button className="btn-ghost" onClick={link} disabled={busy}>
              {tr(lang, "ربط", "Link")}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
