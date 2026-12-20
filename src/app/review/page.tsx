import type { Metadata } from "next";
import { Flashcards } from "@/components/review/Flashcards";

export const metadata: Metadata = { title: "Review" };

export default function ReviewPage() {
  return <Flashcards />;
}
