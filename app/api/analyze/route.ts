import { NextRequest, NextResponse } from "next/server";
import { generateJson, modelName } from "@/lib/gemini";
import { XRayResponse, normalizeAnalysisPayload } from "@/lib/schemas";
import { XRAY_SYSTEM, xrayPrompt } from "@/lib/prompts";
import { upsertSentence, saveAnalysis, upsertVocab, bumpConceptStrength, weakConcepts } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { german?: string; cefr?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const german = (body.german ?? "").trim();
  if (!german) return NextResponse.json({ error: "Missing 'german' field" }, { status: 400 });

  try {
    const weaknesses = weakConcepts(5).map((w) => w.code);
    const data = normalizeAnalysisPayload(await generateJson({
      systemInstruction: XRAY_SYSTEM,
      prompt: xrayPrompt(german, { cefr: body.cefr, userWeaknesses: weaknesses }),
      schema: XRayResponse,
    }));

    const sid = upsertSentence(german, "user");
    saveAnalysis({
      sentence_id: sid,
      kind: "xray",
      payload: data,
      model: modelName(),
    });
    upsertVocab(
      data.vocabulary.map((v) => ({
        lemma: v.lemma,
        pos: v.pos,
        gender: v.gender,
        plural: v.plural,
        valency: v.valency,
        meaning_en: v.meaning_en,
        cognate_hint: v.cognate_hint,
      }))
    );
    for (const code of data.concept_codes) bumpConceptStrength(code, "encounter");

    return NextResponse.json({ ok: true, data });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
