import { NextRequest, NextResponse } from "next/server";
import { listVocab } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const pos = url.searchParams.get("pos") ?? undefined;
  const search = url.searchParams.get("q") ?? undefined;
  const limit = Number(url.searchParams.get("limit") ?? 200);
  const items = listVocab({ pos, search, limit });
  return NextResponse.json({ ok: true, items });
}
