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
import { SYNC_ENABLED, createSyncCode, getSyncCode, pullProgress, pushProgress, setSyncCode } from "@/lib/progress/sync";

export function Settings() {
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
        <h2 className="section-title">⚙️ الإعدادات</h2>
        <div>
          <label htmlFor="voice" className="mb-1 block text-sm font-semibold">
            صوت النطق
          </label>
          <div className="flex gap-2">
            <select
              id="voice"
              className="min-h-11 flex-1 rounded-xl border border-line bg-surface px-3"
              value={settings.voice ?? ""}
              onChange={(e) => updateSettings({ voice: e.target.value || undefined })}
              dir="ltr"
            >
              <option value="">تلقائي (Auto)</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            <button className="btn-ghost" onClick={() => speak("Hello! Nice to meet you.", { voice: settings.voice, rate: settings.rate })}>
              🔊 تجربة
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="rate" className="mb-1 block text-sm font-semibold">
            سرعة النطق: <span dir="ltr">{settings.rate.toFixed(2)}×</span>
          </label>
          <input
            id="rate"
            type="range"
            min={0.5}
            max={1.2}
            step={0.05}
            value={settings.rate}
            onChange={(e) => updateSettings({ rate: Number(e.target.value) })}
            className="w-full accent-brand-600"
          />
        </div>
        <div>
          <label htmlFor="goal" className="mb-1 block text-sm font-semibold">
            الهدف اليومي (عدد الأنشطة)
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
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-brand-600"
            checked={settings.arHints}
            onChange={(e) => updateSettings({ arHints: e.target.checked })}
          />
          <span>إظهار التلميحات العربية في دروس B1 و B2</span>
        </label>
      </section>

      {SYNC_ENABLED && <SyncPanel onMessage={setMsg} />}

      <section className="card space-y-3">
        <h2 className="section-title">💾 بياناتك</h2>
        <p className="text-sm leading-7 text-muted">
          يُحفظ تقدّمك على هذا الجهاز (IndexedDB) ويعمل دون إنترنت. صدّر نسخة احتياطية أو انقلها إلى جهاز آخر.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={download}>
            ⬇️ تصدير
          </button>
          <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
            ⬆️ استيراد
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
                setMsg("تم استيراد التقدّم ودمجه بنجاح.");
              } catch {
                setMsg("الملف غير صالح.");
              }
              e.target.value = "";
            }}
          />
          <button
            className="btn text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
            onClick={() => {
              if (confirm("حذف كل التقدّم على هذا الجهاز؟ لا يمكن التراجع.")) resetProgress();
            }}
          >
            🗑️ حذف التقدّم
          </button>
        </div>
        {msg && (
          <p role="status" className="text-sm font-medium text-brand-700 dark:text-brand-300">
            {msg}
          </p>
        )}
      </section>
    </>
  );
}

function SyncPanel({ onMessage }: { onMessage: (m: string) => void }) {
  const [code, setCode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => setCode(getSyncCode()), []);

  async function enable() {
    setBusy(true);
    const c = createSyncCode();
    setCode(c);
    const ok = await pushProgress(c, getProgress());
    onMessage(ok ? "تم تفعيل المزامنة. احتفظ بالرمز في مكان آمن." : "تعذّر الاتصال بالخادم، سنحاول لاحقًا.");
    setBusy(false);
  }

  async function link() {
    const c = input.trim().toLowerCase();
    if (!/^[a-f0-9]{32}$/.test(c)) return onMessage("الرمز غير صحيح.");
    setBusy(true);
    try {
      const remote = await pullProgress(c);
      setSyncCode(c);
      setCode(c);
      if (remote) applyRemote(remote);
      await pushProgress(c, getProgress());
      onMessage("تم ربط هذا الجهاز ودمج التقدّم.");
    } catch {
      onMessage("تعذّرت المزامنة. تحقّق من الاتصال.");
    }
    setBusy(false);
  }

  return (
    <section className="card space-y-3">
      <h2 className="section-title">☁️ المزامنة بين الأجهزة (اختياري)</h2>
      {code ? (
        <>
          <p className="text-sm text-muted">رمز المزامنة الخاص بك (أدخله على جهاز آخر). لا تشاركه مع أحد:</p>
          <code className="block select-all break-all rounded-xl bg-canvas p-3 text-sm" dir="ltr">
            {code}
          </code>
          <button
            className="btn-ghost"
            onClick={() => {
              setSyncCode(null);
              setCode(null);
            }}
          >
            إيقاف المزامنة على هذا الجهاز
          </button>
        </>
      ) : (
        <>
          <button className="btn-primary" onClick={enable} disabled={busy}>
            تفعيل المزامنة
          </button>
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="لديك رمز؟ ألصقه هنا"
              className="min-h-11 flex-1 rounded-xl border border-line bg-surface px-3"
              dir="ltr"
            />
            <button className="btn-ghost" onClick={link} disabled={busy}>
              ربط
            </button>
          </div>
        </>
      )}
    </section>
  );
}
