import type { Metadata } from "next";
import { getAllLevelsWithStatus } from "@/lib/content/server";
import { ProgressView } from "@/components/progress/ProgressView";
import { Settings } from "@/components/progress/Settings";

export const revalidate = 3600;
export const metadata: Metadata = { title: "تقدّمي" };

export default async function ProgressPage() {
  const levels = await getAllLevelsWithStatus();
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <h1 className="text-2xl font-extrabold">📈 تقدّمي</h1>
      <ProgressView levels={levels} />
      <Settings />
    </div>
  );
}
