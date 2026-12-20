import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllLevelsWithStatus } from "@/lib/content/server";
import { WeeklyPlan } from "@/components/plan/WeeklyPlan";

export const revalidate = 3600;
export const metadata: Metadata = { title: "الخطة الأسبوعية" };

export default async function PlanPage() {
  const levels = await getAllLevelsWithStatus();
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-2xl font-extrabold">🗓️ الخطة الأسبوعية وتقييم التقدّم</h1>
      <p className="mt-1 text-sm leading-7 text-muted">
        خطة كل مستوى كما في خارطة الطريق: علّم على كل يوم تنجزه هذا الأسبوع، وأجب عن أسئلة التقييم قبل الانتقال إلى المستوى التالي.
      </p>
      <Suspense fallback={<div className="card mt-6 h-96 animate-pulse" />}>
        <WeeklyPlan levels={levels} />
      </Suspense>
    </div>
  );
}
