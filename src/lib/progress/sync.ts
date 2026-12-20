import type { Progress } from "./store";

/**
 * Optional cloud sync. Disabled unless NEXT_PUBLIC_SYNC_ENABLED=true.
 *
 * The learner gets a random sync code (128-bit, kept on the device). The code works like a
 * password: entering it on another device downloads and merges the same progress.
 * To use real accounts instead, swap the code for a session from your auth provider
 * (e.g. Auth.js or Supabase Auth) in /api/sync — the client side stays the same.
 */

export const SYNC_ENABLED = process.env.NEXT_PUBLIC_SYNC_ENABLED === "true";
const CODE_KEY = "english-path:sync-code";

export function getSyncCode(): string | null {
  if (typeof localStorage === "undefined") return null;
  return localStorage.getItem(CODE_KEY);
}

export function setSyncCode(code: string | null) {
  if (code) localStorage.setItem(CODE_KEY, code);
  else localStorage.removeItem(CODE_KEY);
}

export function createSyncCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const code = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  setSyncCode(code);
  return code;
}

let timer: ReturnType<typeof setTimeout> | undefined;

/** Debounced push after local changes. Failures are ignored: data is safe locally. */
export function scheduleSync(state: Progress) {
  if (!SYNC_ENABLED) return;
  const code = getSyncCode();
  if (!code) return;
  clearTimeout(timer);
  timer = setTimeout(() => void pushProgress(code, state), 2000);
}

export async function pushProgress(code: string, state: Progress): Promise<boolean> {
  try {
    const res = await fetch("/api/sync", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${code}` },
      body: JSON.stringify(state),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function pullProgress(code: string): Promise<Progress | null> {
  const res = await fetch("/api/sync", {
    headers: { Authorization: `Bearer ${code}` },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Sync failed (${res.status})`);
  return (await res.json()) as Progress;
}
