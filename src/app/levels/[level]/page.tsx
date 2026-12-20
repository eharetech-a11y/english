import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEVEL_IDS, getLevelWithStatus, isLevelId } from "@/lib/content/server";
import { UnitList } from "@/components/levels/UnitList";
import { OfflineDownload } from "@/components/levels/OfflineDownload";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return LEVEL_IDS.map((level) => ({ level }));
}

export async function generateMetadata(props: PageProps<"/levels/[level]">): Promise<Metadata> {
  const { level } = await props.params;
  if (!isLevelId(level)) return {};
  const meta = await getLevelWithStatus(level);
  return { title: `${meta.cefr} · ${meta.title.ar}`, description: meta.goals.join(" · ") };
}

export default async function LevelPage(props: PageProps<"/levels/[level]">) {
  const { level: id } = await props.params;
  if (!isLevelId(id)) notFound();
  const level = await getLevelWithStatus(id);
  const lessonUrls = level.units.flatMap((u) => u.lessons.filter((l) => l.available).map((l) => `/levels/${id}/${l.slug}`));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <header className="flex flex-wrap items-start gap-4">
        <span className="rounded-2xl px-4 py-2 text-2xl font-extrabold text-white" style={{ background: level.color }} lang="en">
          {level.cefr}
        </span>
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold">{level.title.ar}</h1>
          <p className="text-sm text-muted">
            ⏳ {level.duration} · 🔤 {level.words}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/plan?level=${id}`} className="btn-ghost">
            🗓️ الخطة الأسبوعية
          </Link>
          <OfflineDownload urls={lessonUrls} levelId={id} />
        </div>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
        <UnitList level={level} />

        <aside className="space-y-4">
          <section className="card">
            <h2 className="mb-2 font-bold">🎯 أهداف المستوى</h2>
            <ul className="list-inside list-disc space-y-1 text-sm leading-7">
              {level.goals.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </section>
          <section className="card">
            <h2 className="mb-2 font-bold">📐 القواعد</h2>
            <ul className="flex flex-wrap gap-1.5" dir="ltr">
              {level.grammar.map((g) => (
                <li key={g} lang="en" className="chip">
                  {g}
                </li>
              ))}
            </ul>
          </section>
          <section className="card">
            <h2 className="mb-2 font-bold">🧠 نصائح المهارات</h2>
            <dl className="space-y-2 text-sm leading-7">
              {Object.entries(level.skillsAdvice).map(([skill, advice]) => (
                <div key={skill}>
                  <dt className="font-semibold">{SKILL_AR[skill] ?? skill}</dt>
                  <dd className="text-muted">{advice}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="card">
            <h2 className="mb-2 font-bold">📚 مصادر مقترحة</h2>
            <ul className="space-y-1 text-sm leading-7 text-muted" dir="ltr">
              {level.resources.map((r) => (
                <li key={r} lang="en" className="text-start">
                  • {r}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

const SKILL_AR: Record<string, string> = {
  grammar: "القواعد",
  vocabulary: "المفردات",
  listening: "الاستماع",
  speaking: "المحادثة",
  reading: "القراءة",
  writing: "الكتابة",
  shadowing: "الظل (Shadowing)",
};
