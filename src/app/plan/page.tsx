import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllLevelsWithStatus } from "@/lib/content/server";
import { WeeklyPlan } from "@/components/plan/WeeklyPlan";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Weekly plan" };

export default async function PlanPage() {
  const levels = await getAllLevelsWithStatus();
  return (
    <Suspense fallback={<div className="mx-auto mt-6 h-96 max-w-3xl animate-pulse rounded-2xl bg-surface" />}>
      <WeeklyPlan levels={levels} />
    </Suspense>
  );
}
