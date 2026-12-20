import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEVEL_IDS, getLevelWithStatus, isLevelId } from "@/lib/content/server";
import { dirOf, levelLang, tr } from "@/lib/lang";
import { localTitle } from "@/lib/levelStats";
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
  return { title: `${meta.cefr} · ${localTitle(meta.title, levelLang(level))}`, description: meta.goals.join(" ") };
}

const SKILL_NAMES: Record<string, { ar: string; en: string }> = {
  grammar: { ar: "القواعد", en: "Grammar" },
  vocabulary: { ar: "المفردات", en: "Vocabulary" },
  listening: { ar: "الاستماع", en: "Listening" },
  speaking: { ar: "المحادثة", en: "Speaking" },
  reading: { ar: "القراءة", en: "Reading" },
  writing: { ar: "الكتابة", en: "Writing" },
  shadowing: { ar: "الظل (Shadowing)", en: "Shadowing" },
};

export default async function LevelPage(props: PageProps<"/levels/[level]">) {
  const { level: id } = await props.params;
  if (!isLevelId(id)) notFound();
  const level = await getLevelWithStatus(id);
  const lang = levelLang(id);
  const lessonUrls = level.units.flatMap((u) => u.lessons.filter((l) => l.available).map((l) => `/levels/${id}/${l.slug}`));

  return (
    <div lang={lang} dir={dirOf(lang)} className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <header>
        <Link href="/levels" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
          {tr(lang, "المستويات", "Levels")}
        </Link>
        <div className="mt-2 flex items-center gap-4">
          <span className="grid h-14 w-16 place-items-center rounded-xl bg-brand-500 text-lg font-extrabold text-white" lang="en">
            {level.cefr}
          </span>
          <div>
            <h1 className="text-2xl font-extrabold">{localTitle(level.title, lang)}</h1>
            <p className="text-sm text-muted">
              {level.duration} · {level.words}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/plan?level=${id}`} className="btn-ghost">
            {tr(lang, "الخطة الأسبوعية", "Weekly plan")}
          </Link>
          <OfflineDownload urls={lessonUrls} levelId={id} lang={lang} />
        </div>
      </header>

      <section className="card">
        <p className="eyebrow mb-2">{tr(lang, "في نهاية المستوى ستستطيع", "By the end of this level you can")}</p>
        <ul className="list-disc space-y-1 ps-5 leading-7">
          {level.goals.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </section>

      <UnitList level={level} />

      <div className="space-y-3">
        <Details title={tr(lang, "قواعد المستوى", "Grammar in this level")}>
          <ul className="flex flex-wrap gap-1.5" dir="ltr">
            {level.grammar.map((g) => (
              <li key={g} lang="en" className="chip">
                {g}
              </li>
            ))}
          </ul>
        </Details>
        <Details title={tr(lang, "نصائح لكل مهارة", "Tips for each skill")}>
          <dl className="space-y-3 text-sm leading-7">
            {Object.entries(level.skillsAdvice).map(([skill, advice]) => (
              <div key={skill}>
                <dt className="font-semibold">{SKILL_NAMES[skill]?.[lang] ?? skill}</dt>
                <dd className="text-muted">{advice}</dd>
              </div>
            ))}
          </dl>
        </Details>
        <Details title={tr(lang, "مصادر مقترحة", "Suggested resources")}>
          <ul className="list-disc space-y-1 ps-5 text-sm leading-7 text-muted" dir="ltr" lang="en">
            {level.resources.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Details>
      </div>
    </div>
  );
}

function Details({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="card group p-0">
      <summary className="flex cursor-pointer list-none items-center justify-between p-5 font-bold">
        {title}
        <span className="text-muted transition group-open:rotate-45">+</span>
      </summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}
