import { NextRequest, NextResponse } from "next/server";
import { listMistakes, listDrills } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const limit = Number(url.searchParams.get("limit") ?? 30);
  const mistakes = listMistakes({ due_only: true, limit }).map((m) => ({
    kind: "mistake" as const,
    ...m,
  }));
  const drills = listDrills({ due_only: true, limit }).map((d) => ({
    kind: "drill" as const,
    ...d,
  }));
  // Interleave mistakes and drills, but prioritize older fsrs_due first
  const merged = [...mistakes, ...drills].sort((a, b) => a.fsrs_due - b.fsrs_due).slice(0, limit);
  return NextResponse.json({ ok: true, items: merged, counts: { mistakes: mistakes.length, drills: drills.length } });
}
