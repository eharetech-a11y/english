import type { Metadata } from "next";
import { Flashcards } from "@/components/review/Flashcards";

export const metadata: Metadata = { title: "المراجعة" };

export default function ReviewPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <h1 className="text-2xl font-extrabold">🃏 المراجعة المتباعدة</h1>
      <p className="mt-1 text-sm leading-7 text-muted">
        تُضاف مفردات كل درس تنهيه إلى هنا تلقائيًا. التطبيق يحدد موعد مراجعة كل كلمة حسب سهولتها عليك. راجع يوميًا، وأضف 10–15 كلمة جديدة فقط في اليوم.
      </p>
      <Flashcards />
    </div>
  );
}
