import { NextResponse, type NextRequest } from "next/server";
import { keyFromAuthHeader, syncStore } from "@/lib/server/syncStore";
import { mergeProgress } from "@/lib/progress/merge";
import type { Progress } from "@/lib/progress/store";

const MAX_BYTES = 1_000_000;
const enabled = () => process.env.NEXT_PUBLIC_SYNC_ENABLED === "true";
const noStore = { "Cache-Control": "no-store" };

export async function GET(req: NextRequest) {
  if (!enabled()) return NextResponse.json({ error: "sync disabled" }, { status: 404, headers: noStore });
  const key = keyFromAuthHeader(req.headers.get("authorization"));
  if (!key) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: noStore });
  const json = await syncStore.get(key);
  if (!json) return NextResponse.json({ error: "not found" }, { status: 404, headers: noStore });
  return new NextResponse(json, { headers: { "Content-Type": "application/json", ...noStore } });
}

export async function PUT(req: NextRequest) {
  if (!enabled()) return NextResponse.json({ error: "sync disabled" }, { status: 404, headers: noStore });
  const key = keyFromAuthHeader(req.headers.get("authorization"));
  if (!key) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: noStore });

  const body = await req.text();
  if (body.length > MAX_BYTES) return NextResponse.json({ error: "too large" }, { status: 413, headers: noStore });

  let incoming: Progress;
  try {
    incoming = JSON.parse(body) as Progress;
    if (incoming.version !== 1 || typeof incoming.lessons !== "object") throw new Error();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400, headers: noStore });
  }

  // Merge with what the server has, so two devices never overwrite each other's work.
  const existing = await syncStore.get(key);
  const merged = existing ? mergeProgress(JSON.parse(existing) as Progress, incoming) : incoming;
  await syncStore.put(key, JSON.stringify(merged));
  return NextResponse.json({ ok: true, updatedAt: merged.updatedAt }, { headers: noStore });
}
