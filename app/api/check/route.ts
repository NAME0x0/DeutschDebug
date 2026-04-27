import { NextRequest, NextResponse } from "next/server";
import { generateJson } from "@/lib/gemini";
import { CheckResponse } from "@/lib/schemas";
import { CHECK_SYSTEM, checkPrompt } from "@/lib/prompts";
import { addMistake } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { attempt?: string; intent?: string; auto_log?: boolean } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const attempt = (body.attempt ?? "").trim();
  if (!attempt) return NextResponse.json({ error: "Missing 'attempt' field" }, { status: 400 });

  try {
    const data = await generateJson({
      systemInstruction: CHECK_SYSTEM,
      prompt: checkPrompt(attempt, body.intent),
      schema: CheckResponse,
    });

    let logged_ids: number[] = [];
    if ((body.auto_log ?? true) && !data.is_correct && data.errors.length > 0) {
      for (const err of data.errors) {
        const id = addMistake({
          user_input: attempt,
          correction: data.corrected,
          context: body.intent ?? null,
          error_type: err.error_type,
          explanation: err.explanation,
          severity: err.severity,
          source: "check",
          concept_codes: err.concept_codes,
        });
        logged_ids.push(id);
      }
    }

    return NextResponse.json({ ok: true, data, logged_ids });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
