import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Storage for synced progress. The default stores JSON files in ./.data (fine for a single
 * self-hosted server). For serverless hosting, implement SyncStore with a database
 * (Postgres/Prisma, Supabase, Redis, DynamoDB…) and export it as `syncStore`.
 *
 * The sync code is never stored: only its SHA-256 hash is used as the key.
 */
export interface SyncStore {
  get(key: string): Promise<string | null>;
  put(key: string, json: string): Promise<void>;
}

const DIR = path.join(process.cwd(), ".data", "sync");

const fileStore: SyncStore = {
  async get(key) {
    try {
      return await fs.readFile(path.join(DIR, `${key}.json`), "utf8");
    } catch {
      return null;
    }
  },
  async put(key, json) {
    await fs.mkdir(DIR, { recursive: true });
    const file = path.join(DIR, `${key}.json`);
    await fs.writeFile(`${file}.tmp`, json, "utf8");
    await fs.rename(`${file}.tmp`, file);
  },
};

export const syncStore: SyncStore = fileStore;

export function keyFromAuthHeader(header: string | null): string | null {
  const code = header?.match(/^Bearer ([a-f0-9]{32})$/)?.[1];
  if (!code) return null;
  return createHash("sha256")
    .update(`${process.env.SYNC_TOKEN_SECRET ?? ""}:${code}`)
    .digest("hex");
}
