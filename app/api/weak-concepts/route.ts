import { NextRequest, NextResponse } from "next/server";
import { weakConcepts, allConceptStrength } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const all = url.searchParams.get("all") === "1";
  if (all) return NextResponse.json({ ok: true, items: allConceptStrength() });
  const limit = Number(url.searchParams.get("limit") ?? 12);
  return NextResponse.json({ ok: true, items: weakConcepts(limit) });
}
