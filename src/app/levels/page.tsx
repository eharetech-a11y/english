import type { Metadata } from "next";
import { getAllLevelsWithStatus } from "@/lib/content/server";
import { LevelCards } from "@/components/levels/LevelCards";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Levels" };

export default async function LevelsPage() {
  const levels = await getAllLevelsWithStatus();
  return <LevelCards levels={levels} />;
}
