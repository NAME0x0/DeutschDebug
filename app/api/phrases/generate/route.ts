import { NextRequest, NextResponse } from "next/server";
import { generateJson } from "@/lib/gemini";
import { PhrasePackResponse } from "@/lib/schemas";
import { PHRASE_PACK_SYSTEM, phrasePackPrompt } from "@/lib/prompts";
import { addPhrases } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { topic?: string; cefr?: string; count?: number; register?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const topic = (body.topic ?? "").trim();
  if (!topic) return NextResponse.json({ error: "Missing 'topic' field" }, { status: 400 });

  try {
    const data = await generateJson({
      systemInstruction: PHRASE_PACK_SYSTEM,
      prompt: phrasePackPrompt(topic, { cefr: body.cefr, count: body.count, register: body.register }),
      schema: PhrasePackResponse,
      temperature: 0.7,
    });
    const inserted = addPhrases(
      data.phrases.map((p) => ({
        german: p.german,
        english: p.english,
        topic: data.topic || topic,
        register: p.register,
        cefr: p.cefr,
        notes: p.notes,
      }))
    );
    return NextResponse.json({ ok: true, generated: data.phrases.length, inserted, topic: data.topic });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
