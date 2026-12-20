import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

/**
 * On-demand ISR after content changes.
 *   curl -X POST https://your.app/api/revalidate \
 *     -H "Authorization: Bearer $REVALIDATE_SECRET" -H "Content-Type: application/json" \
 *     -d '{"tag":"lesson:a0-a1/hello-and-introductions"}'
 * Tags: "content" (everything), "level:<id>", "lesson:<level>/<slug>", "placement".
 */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { tag = "content", path } = (await req.json().catch(() => ({}))) as { tag?: string; path?: string };
  revalidateTag(tag, "max");
  if (path) revalidatePath(path);
  return NextResponse.json({ revalidated: true, tag, path: path ?? null, now: Date.now() });
}
