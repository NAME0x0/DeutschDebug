import { NextResponse } from "next/server";
import { CONCEPTS } from "@/lib/concepts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ok: true, items: CONCEPTS });
}
