import { NextRequest, NextResponse } from "next/server";
import { listPhrases, listTopics } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const topic = url.searchParams.get("topic") ?? undefined;
  const cefr = url.searchParams.get("cefr") ?? undefined;
  const limit = Number(url.searchParams.get("limit") ?? 200);
  const topicsOnly = url.searchParams.get("topics") === "1";
  if (topicsOnly) {
    return NextResponse.json({ ok: true, topics: listTopics() });
  }
  const items = listPhrases({ topic, cefr, limit });
  return NextResponse.json({ ok: true, items, topics: listTopics() });
}
