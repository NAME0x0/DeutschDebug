import { NextRequest, NextResponse } from "next/server";
import { generateJson, modelName } from "@/lib/gemini";
import { ComposeResponse, normalizeAnalysisPayload } from "@/lib/schemas";
import { COMPOSE_SYSTEM, composePrompt } from "@/lib/prompts";
import { upsertSentence, saveAnalysis, upsertVocab, bumpConceptStrength, weakConcepts } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { english?: string; cefr?: string; tone?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const english = (body.english ?? "").trim();
  if (!english) return NextResponse.json({ error: "Missing 'english' field" }, { status: 400 });

  try {
    const weaknesses = weakConcepts(5).map((w) => w.code);
    const data = normalizeAnalysisPayload(await generateJson({
      systemInstruction: COMPOSE_SYSTEM,
      prompt: composePrompt(english, { cefr: body.cefr, tone: body.tone, userWeaknesses: weaknesses }),
      schema: ComposeResponse,
    }));

    const sid = upsertSentence(data.german_natural, "compose");
    saveAnalysis({
      sentence_id: sid,
      kind: "compose",
      english_input: english,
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
