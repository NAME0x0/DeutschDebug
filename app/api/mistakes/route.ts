import { NextRequest, NextResponse } from "next/server";
import { addMistake, listMistakes, deleteMistake } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const due_only = url.searchParams.get("due") === "1";
  const concept = url.searchParams.get("concept") ?? undefined;
  const search = url.searchParams.get("q") ?? undefined;
  const limit = Number(url.searchParams.get("limit") ?? 100);
  const items = listMistakes({ due_only, concept, search, limit });
  return NextResponse.json({ ok: true, items });
}

export async function POST(req: NextRequest) {
  let body: {
    user_input?: string;
    correction?: string;
    context?: string;
    error_type?: string;
    explanation?: string;
    severity?: "low" | "medium" | "high";
    concept_codes?: string[];
  } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body.user_input || !body.correction || !body.error_type || !body.explanation) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  const id = addMistake({
    user_input: body.user_input,
    correction: body.correction,
    context: body.context ?? null,
    error_type: body.error_type,
    explanation: body.explanation,
    severity: body.severity ?? "medium",
    source: "manual",
    concept_codes: body.concept_codes ?? [],
  });
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(req: NextRequest) {
  const url = new URL(req.url);
  const id = Number(url.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  deleteMistake(id);
  return NextResponse.json({ ok: true });
}
