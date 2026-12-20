import { getAllLevelsWithStatus } from "@/lib/content/server";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const revalidate = 3600;

export default async function HomePage() {
  const levels = await getAllLevelsWithStatus();
  return <Dashboard levels={levels} />;
}
