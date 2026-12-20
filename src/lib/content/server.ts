import { promises as fs } from "node:fs";
import path from "node:path";
import { unstable_cache } from "next/cache";
import type { Lesson, LessonSummary, LevelId, LevelMeta } from "./types";
import type { PlacementQuestion } from "@/lib/placement";

/**
 * Server-side content loader.
 *
 * Two sources, same API:
 *  1. CONTENT_API_URL set  -> JSON is fetched from a CMS/CDN with Next.js fetch caching
 *                             (`next.revalidate` + `next.tags`), so it is cached in the Data Cache.
 *  2. default              -> JSON is read from /content on disk, wrapped in `unstable_cache`
 *                             with the same revalidate time and tags.
 *
 * Either way, POST /api/revalidate with { tag: "content" } refreshes everything on demand.
 */

export const LEVEL_IDS: LevelId[] = ["a0-a1", "a2", "b1", "b2"];
export const CONTENT_REVALIDATE = 3600; // seconds

const CONTENT_DIR = path.join(process.cwd(), "content");
const REMOTE = process.env.CONTENT_API_URL?.replace(/\/$/, "");

async function readJson<T>(relPath: string, tags: string[]): Promise<T | null> {
  if (REMOTE) {
    const res = await fetch(`${REMOTE}/${relPath}`, {
      next: { revalidate: CONTENT_REVALIDATE, tags: ["content", ...tags] },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Content fetch failed (${res.status}) for ${relPath}`);
    return (await res.json()) as T;
  }
  const file = path.join(CONTENT_DIR, relPath);
  // The file's mtime + size are part of the cache key, so an edited file is never served
  // from a stale cache (the Data Cache survives rebuilds, including Vercel's build cache).
  const stat = await fs.stat(file).catch(() => null);
  if (!stat) return null;
  return unstable_cache(
    async () => JSON.parse(await fs.readFile(file, "utf8")) as T,
    ["content-file", relPath, String(stat.mtimeMs), String(stat.size)],
    { revalidate: CONTENT_REVALIDATE, tags: ["content", ...tags] },
  )();
}

export function isLevelId(value: string): value is LevelId {
  return (LEVEL_IDS as string[]).includes(value);
}

export async function getLevel(id: LevelId): Promise<LevelMeta> {
  const level = await readJson<LevelMeta>(`levels/${id}/level.json`, [`level:${id}`]);
  if (!level) throw new Error(`Missing level file for ${id}`);
  return level;
}

export async function getAllLevels(): Promise<LevelMeta[]> {
  return Promise.all(LEVEL_IDS.map(getLevel));
}

export async function getLesson(level: LevelId, slug: string): Promise<Lesson | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  return readJson<Lesson>(`levels/${level}/lessons/${slug}.json`, [
    `level:${level}`,
    `lesson:${level}/${slug}`,
  ]);
}

/** Every lesson listed in level.json, flagged with whether its file exists. */
export async function getLessonSummaries(level: LevelMeta): Promise<LessonSummary[]> {
  const out: LessonSummary[] = [];
  for (const unit of level.units) {
    for (const l of unit.lessons) {
      const lesson = await getLesson(level.id, l.slug);
      out.push({ slug: l.slug, level: level.id, unit: unit.id, title: l.title, available: !!lesson });
    }
  }
  return out;
}

/** Used by generateStaticParams: only lessons with content are prerendered. */
export async function getAllLessonParams(): Promise<{ level: string; lesson: string }[]> {
  const params: { level: string; lesson: string }[] = [];
  for (const level of await getAllLevels()) {
    for (const s of await getLessonSummaries(level)) {
      if (s.available) params.push({ level: level.id, lesson: s.slug });
    }
  }
  return params;
}

export async function getPlacementTest(): Promise<PlacementQuestion[]> {
  return (await readJson<PlacementQuestion[]>("placement.json", ["placement"])) ?? [];
}

export type LevelWithStatus = Omit<LevelMeta, "units"> & {
  units: (Omit<LevelMeta["units"][number], "lessons"> & {
    lessons: (LevelMeta["units"][number]["lessons"][number] & { available: boolean })[];
  })[];
};

/** Level metadata plus, for every listed lesson, whether its content file exists. */
export async function getLevelWithStatus(id: LevelId): Promise<LevelWithStatus> {
  const level = await getLevel(id);
  const summaries = await getLessonSummaries(level);
  const available = new Set(summaries.filter((s) => s.available).map((s) => s.slug));
  return {
    ...level,
    units: level.units.map((u) => ({
      ...u,
      lessons: u.lessons.map((l) => ({ ...l, available: available.has(l.slug) })),
    })),
  };
}

export async function getAllLevelsWithStatus(): Promise<LevelWithStatus[]> {
  return Promise.all(LEVEL_IDS.map(getLevelWithStatus));
}
