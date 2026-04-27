import { NextRequest, NextResponse } from "next/server";
import { reviewMistake } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  let body: { grade?: "again" | "hard" | "good" | "easy" } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const grade = body.grade;
  if (!grade || !["again", "hard", "good", "easy"].includes(grade)) {
    return NextResponse.json({ error: "Invalid grade" }, { status: 400 });
  }
  const updated = reviewMistake(id, grade);
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, item: updated });
}
