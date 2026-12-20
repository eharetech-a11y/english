import type { Metadata } from "next";
import { getPlacementTest } from "@/lib/content/server";
import { PlacementTest } from "@/components/placement/PlacementTest";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Placement test" };

export default async function PlacementPage() {
  const questions = await getPlacementTest();
  return <PlacementTest questions={questions} />;
}
