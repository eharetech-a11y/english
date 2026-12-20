import type { Metadata } from "next";
import { getPlacementTest } from "@/lib/content/server";
import { PlacementTest } from "@/components/placement/PlacementTest";

export const revalidate = 3600;
export const metadata: Metadata = { title: "اختبار تحديد المستوى" };

export default async function PlacementPage() {
  const questions = await getPlacementTest();
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="text-2xl font-extrabold">🧭 اختبار تحديد المستوى</h1>
      <p className="mt-1 text-sm leading-7 text-muted">
        {questions.length} سؤالًا قصيرًا من A1 إلى B2 (قواعد، مفردات، قراءة، واستماع). لا تخمّن: اختر «لا أعرف» إن لم تكن متأكدًا، فالنتيجة أدق. يستغرق حوالي 10 دقائق.
      </p>
      <PlacementTest questions={questions} />
    </div>
  );
}
