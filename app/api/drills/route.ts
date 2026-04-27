import { NextRequest, NextResponse } from "next/server";
import { generateJson } from "@/lib/gemini";
import { DrillBatchResponse } from "@/lib/schemas";
import { DRILLS_SYSTEM, drillsPrompt } from "@/lib/prompts";
import { addDrill, listDrills, weakConcepts, listMistakes } from "@/lib/store";
import { CONCEPT_BY_CODE } from "@/lib/concepts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const due_only = url.searchParams.get("due") === "1";
  const concept = url.searchParams.get("concept") ?? undefined;
  const limit = Number(url.searchParams.get("limit") ?? 100);
  const items = listDrills({ due_only, concept, limit });
  return NextResponse.json({ ok: true, items });
}

export async function POST(req: NextRequest) {
  let body: { concept_code?: string; count?: number } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  let conceptCode = body.concept_code;
  if (!conceptCode) {
    const w = weakConcepts(1);
    conceptCode = w[0]?.code;
  }
  if (!conceptCode) {
    return NextResponse.json(
      { error: "No weak concepts yet. Use Check or X-Ray first to log mistakes." },
      { status: 400 }
    );
  }
  const concept = CONCEPT_BY_CODE.get(conceptCode);
  if (!concept) return NextResponse.json({ error: `Unknown concept: ${conceptCode}` }, { status: 400 });

  const recent = listMistakes({ concept: conceptCode, limit: 5 }).map((m) => ({
    user_input: m.user_input,
    correction: m.correction,
    explanation: m.explanation,
  }));

  try {
    const data = await generateJson({
      systemInstruction: DRILLS_SYSTEM,
      prompt: drillsPrompt({
        conceptCode,
        conceptLabel: concept.label,
        recentMistakes: recent,
        count: body.count ?? 5,
      }),
      schema: DrillBatchResponse,
    });

    const ids: number[] = [];
    for (const d of data.drills) {
      const id = addDrill({
        type: d.type,
        prompt: d.prompt,
        answer: d.answer,
        alternatives: d.alternatives,
        rationale: d.rationale,
        concept_code: d.concept_code ?? conceptCode,
      });
      ids.push(id);
    }
    return NextResponse.json({ ok: true, generated: ids.length, ids, concept: conceptCode });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
