import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllLessonParams, getLesson, getLevelWithStatus, isLevelId } from "@/lib/content/server";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";

/**
 * Lesson pages are statically generated at build time (SSG) and regenerated in the
 * background at most once an hour (ISR). Lessons added later (dynamicParams) are rendered
 * on first request and then cached the same way. POST /api/revalidate refreshes on demand.
 */
export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return getAllLessonParams();
}

export async function generateMetadata(props: PageProps<"/levels/[level]/[lesson]">): Promise<Metadata> {
  const { level, lesson: slug } = await props.params;
  if (!isLevelId(level)) return {};
  const lesson = await getLesson(level, slug);
  if (!lesson) return {};
  return {
    title: lesson.explanationLang === "ar" && lesson.title.ar ? `${lesson.title.ar} (${lesson.title.en})` : lesson.title.en,
    description: lesson.description.replace(/[`*]/g, ""),
  };
}

export default async function LessonPage(props: PageProps<"/levels/[level]/[lesson]">) {
  const { level: levelId, lesson: slug } = await props.params;
  if (!isLevelId(levelId)) notFound();
  const [lesson, level] = await Promise.all([getLesson(levelId, slug), getLevelWithStatus(levelId)]);
  if (!lesson) notFound();

  const ordered = level.units.flatMap((u) => u.lessons);
  const i = ordered.findIndex((l) => l.slug === slug);
  const nextItem = ordered.slice(i + 1).find((l) => l.available) ?? null;

  return (
    <LessonPlayer
      lesson={lesson}
      level={{ id: level.id, cefr: level.cefr, title: level.title }}
      next={nextItem ? { slug: nextItem.slug, title: nextItem.title } : null}
    />
  );
}
