import type { Metadata } from "next";
import { getAllLevelsWithStatus } from "@/lib/content/server";
import { LevelCards } from "@/components/levels/LevelCards";

export const revalidate = 3600;
export const metadata: Metadata = { title: "المستويات" };

export default async function LevelsPage() {
  const levels = await getAllLevelsWithStatus();
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-2xl font-extrabold">المستويات</h1>
      <p className="mt-1 text-muted">
        أربعة مستويات حسب الإطار الأوروبي (CEFR). المدة التقريبية للوصول إلى B2: من 15 إلى 22 شهرًا بمعدل ساعة إلى ساعتين يوميًا.
      </p>
      <LevelCards levels={levels} />
    </div>
  );
}
