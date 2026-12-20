/**
 * Tiny key-value store: IndexedDB first, localStorage as a fallback
 * (e.g. Safari private mode or very old browsers). No dependencies.
 */

const DB_NAME = "english-path";
const STORE = "kv";
let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  return dbPromise;
}

function lsGet<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(`${DB_NAME}:${key}`);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

function lsSet(key: string, value: unknown) {
  try {
    localStorage.setItem(`${DB_NAME}:${key}`, JSON.stringify(value));
  } catch {
    /* quota exceeded or disabled: IndexedDB still has the data */
  }
}

export async function kvGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  if (!db) return lsGet<T>(key);
  return new Promise((resolve) => {
    try {
      const req = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? lsGet<T>(key));
      req.onerror = () => resolve(lsGet<T>(key));
    } catch {
      resolve(lsGet<T>(key));
    }
  });
}

/** Writes to IndexedDB and mirrors to localStorage, so a synchronous first read is possible. */
export async function kvSet(key: string, value: unknown): Promise<void> {
  lsSet(key, value);
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/** Synchronous read from the localStorage mirror (used for the very first render). */
export function kvPeek<T>(key: string): T | undefined {
  if (typeof localStorage === "undefined") return undefined;
  return lsGet<T>(key);
}
