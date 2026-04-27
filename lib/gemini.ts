import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
const API_KEY = process.env.GEMINI_API_KEY;

let _client: GoogleGenAI | null = null;
function client(): GoogleGenAI {
  if (!API_KEY) {
    throw new Error("GEMINI_API_KEY not set. Add it to .env.local. Get a free key at https://aistudio.google.com/apikey");
  }
  if (!_client) _client = new GoogleGenAI({ apiKey: API_KEY });
  return _client;
}

export function modelName(): string {
  return MODEL;
}

export async function generateJson<S extends z.ZodTypeAny>(opts: {
  systemInstruction: string;
  prompt: string;
  schema: S;
  temperature?: number;
  maxRetries?: number;
}): Promise<z.infer<S>> {
  const ai = client();
  const maxRetries = opts.maxRetries ?? 1;
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const resp = await ai.models.generateContent({
        model: MODEL,
        contents: opts.prompt,
        config: {
          systemInstruction: opts.systemInstruction,
          responseMimeType: "application/json",
          temperature: opts.temperature ?? 0.4,
        },
      });
      const text = resp.text ?? "";
      const json = extractJson(text);
      const parsed = opts.schema.safeParse(json);
      if (!parsed.success) {
        lastErr = new Error(`Schema validation failed: ${parsed.error.message}`);
        if (attempt < maxRetries) continue;
        throw lastErr;
      }
      return parsed.data;
    } catch (e) {
      lastErr = e;
      if (attempt >= maxRetries) throw e;
    }
  }
  throw lastErr ?? new Error("Unknown Gemini error");
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  // Strip markdown fences if the model added them despite instructions.
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fenced ? fenced[1] : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    // Fallback: find the outermost JSON object.
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) {
      throw new Error(`Gemini did not return JSON. Raw: ${trimmed.slice(0, 300)}`);
    }
    return JSON.parse(candidate.slice(start, end + 1));
  }
}
