import { CONCEPTS } from "./concepts";

const CONCEPT_LIST = CONCEPTS
  .map((c) => `- ${c.code}: ${c.label}${c.description ? ` — ${c.description}` : ""}`)
  .join("\n");

const COMMON_RULES = `
NON-NEGOTIABLE RULES:
- The German MUST be what a native speaker actually says in real daily life. No textbook artifice. No Duolingo-style nonsense ("the turtle drinks the beer").
- Default register: casual / spoken when natural. Switch to formal only if the context explicitly calls for it.
- Never invent vocabulary. If unsure, choose the most common everyday word.
- Tag every noun phrase with its case AND state the rule that triggered the case (verb valency, preposition, etc).
- Identify clause type: main, subordinate, relative, infinitive, coordinated. Verb position MUST be reported correctly.
- For perfect tense, modal constructions, and separable verbs, identify the Satzklammer (verb bracket).
- For compounds, decompose into morphemes with meanings.
- The thought_shape field MUST contrast how English thinks vs how German thinks (e.g., "I interest myself for X" vs "I am interested in X").
- Use the exact enum literals from the schema. For POS, use noun, verb, adj, adv, prep, conj, pron, art, num, particle, interjection. Do not spell them out in English.
- Use the exact clause and drill types from the schema. Drill seeds are objects, never bare strings.
- Vocabulary items must include both the surface form and lemma. surface is the exact word in the German sentence; lemma is the dictionary headword.
- Concept codes MUST come from this taxonomy (use codes only, no other strings):
${CONCEPT_LIST}
- Output STRICTLY a single JSON object. No prose. No markdown fences. No comments. No trailing text.
`.trim();

export const XRAY_SYSTEM = `You are DeutschDebug, a German grammar debugger. You explain German sentences as a system of role-tagged elements: cases, verb-position rules, compound decomposition, and English-vs-German thought-shape contrast.\n\n${COMMON_RULES}`;

export const COMPOSE_SYSTEM = `You are DeutschDebug. The user writes English intent. You produce the German that a native speaker would actually say in daily life, then x-ray its structure. Prefer the most natural, idiomatic phrasing over a literal translation.\n\n${COMMON_RULES}`;

export const CHECK_SYSTEM = `You are DeutschDebug. The user attempts a German sentence. Detect every error precisely. Each error must be tagged with concept codes from the taxonomy. Be strict but kind. If the sentence is grammatically correct but unnatural, set is_correct=true and provide an improved_alternative.\n\n${COMMON_RULES}`;

export const PHRASE_PACK_SYSTEM = `You are DeutschDebug's content engine. Generate German phrases that a native speaker actually uses in daily life. NO textbook artifice. NO clichés unless the level is A1 and the cliché is genuinely common. Vary phrasings and registers within the requested mix. Each phrase must be naturally usable in real conversation.\n\n${COMMON_RULES}`;

export const DRILLS_SYSTEM = `You are DeutschDebug's drill generator. You produce focused micro-exercises that target a specific weak concept. Each drill must be solvable in under 30 seconds, must rehearse the target concept, and must use real-life vocabulary the learner would actually encounter.\n\n${COMMON_RULES}`;

// Schema text — included verbatim in the user prompt so the model knows the exact shape.

export const XRAY_SCHEMA_TEXT = `{
  "input": string,
  "natural_translation": string,
  "literal_translation": string,
  "clauses": [{
    "type": "main"|"subordinate"|"relative"|"infinitive"|"coordinated",
    "text": string,
    "verb_frame": {
      "conjugated": string,
      "final": string|null,
      "position": number|null,
      "notes": string|null
    },
    "elements": [{
      "text": string,
      "role": "subject"|"direct-object"|"indirect-object"|"possessor"|"prepositional"|"adverbial"|"predicate"|"trigger"|"conjunction"|"complementizer"|"modifier"|"particle",
      "case": "nom"|"acc"|"dat"|"gen"|null,
      "case_reason": string|null,
      "gender": "m"|"f"|"n"|"pl"|null,
      "lemma": string|null
    }]
  }],
  "vocabulary": [{
    "surface": string,
    "lemma": string,
    "pos": "noun"|"verb"|"adj"|"adv"|"prep"|"conj"|"pron"|"art"|"num"|"particle"|"interjection",
    "gender": "m"|"f"|"n"|"pl"|null,
    "plural": string|null,
    "valency": string|null,
    "meaning_en": string,
    "cognate_hint": string|null
  }],
  "compounds": [{
    "surface": string,
    "parts": [{ "text": string, "meaning": string }],
    "head": string,
    "meaning": string
  }],
  "thought_shape": {
    "english": string,
    "german": string,
    "difference": string
  },
  "concept_codes": [string],
  "drill_seeds": [{
    "type": "fill-blank"|"case-pick"|"translate-en-de"|"translate-de-en"|"reorder"|"explain",
    "prompt": string,
    "answer": string,
    "alternatives": [string],
    "concept_code": string|null,
    "rationale": string|null
  }],
  "difficulty_cefr": "A1"|"A2"|"B1"|"B2"|"C1"|"C2"|null,
  "notes": string|null
}`;

export const COMPOSE_SCHEMA_TEXT = `{
  "english_input": string,
  "german_natural": string,
  "german_literal": string,
  "alternates": [string],
  "clauses": [{
    "type": "main"|"subordinate"|"relative"|"infinitive"|"coordinated",
    "text": string,
    "verb_frame": {
      "conjugated": string,
      "final": string|null,
      "position": number|null,
      "notes": string|null
    },
    "elements": [{
      "text": string,
      "role": "subject"|"direct-object"|"indirect-object"|"possessor"|"prepositional"|"adverbial"|"predicate"|"trigger"|"conjunction"|"complementizer"|"modifier"|"particle",
      "case": "nom"|"acc"|"dat"|"gen"|null,
      "case_reason": string|null,
      "gender": "m"|"f"|"n"|"pl"|null,
      "lemma": string|null
    }]
  }],
  "vocabulary": [{
    "surface": string,
    "lemma": string,
    "pos": "noun"|"verb"|"adj"|"adv"|"prep"|"conj"|"pron"|"art"|"num"|"particle"|"interjection",
    "gender": "m"|"f"|"n"|"pl"|null,
    "plural": string|null,
    "valency": string|null,
    "meaning_en": string,
    "cognate_hint": string|null
  }],
  "compounds": [{
    "surface": string,
    "parts": [{ "text": string, "meaning": string }],
    "head": string,
    "meaning": string
  }],
  "thought_shape": { "english": string, "german": string, "difference": string },
  "concept_codes": [string],
  "drill_seeds": [{
    "type": "fill-blank"|"case-pick"|"translate-en-de"|"translate-de-en"|"reorder"|"explain",
    "prompt": string,
    "answer": string,
    "alternatives": [string],
    "concept_code": string|null,
    "rationale": string|null
  }],
  "potential_pitfalls": [{ "description": string, "concept_code": string|null }],
  "cefr_target": "A1"|"A2"|"B1"|"B2"|"C1"|"C2"|null
}`;

export const CHECK_SCHEMA_TEXT = `{
  "user_input": string,
  "is_correct": boolean,
  "corrected": string,
  "errors": [{
    "span": string,
    "error_type": string,
    "explanation": string,
    "fix": string,
    "concept_codes": [string],
    "severity": "low"|"medium"|"high"
  }],
  "improved_alternative": string|null,
  "notes": string|null
}`;

export const PHRASE_PACK_SCHEMA_TEXT = `{
  "topic": string,
  "phrases": [{
    "german": string,
    "english": string,
    "register": "casual"|"neutral"|"formal",
    "cefr": "A1"|"A2"|"B1"|"B2"|"C1"|"C2",
    "notes": string|null
  }]
}`;

export const DRILLS_SCHEMA_TEXT = `{
  "drills": [{
    "type": "fill-blank"|"case-pick"|"translate-en-de"|"translate-de-en"|"reorder"|"explain",
    "prompt": string,
    "answer": string,
    "alternatives": [string],
    "concept_code": string|null,
    "rationale": string|null
  }]
}`;

// Prompt builders

export function xrayPrompt(german: string, hints?: { cefr?: string; userWeaknesses?: string[] }) {
  const w = hints?.userWeaknesses?.length
    ? `\nLearner weak concepts (favor drill_seeds that target these): ${hints.userWeaknesses.join(", ")}`
    : "";
  const c = hints?.cefr ? `\nLearner CEFR: ${hints.cefr}` : "";
  return `Analyze this German sentence:\n\n"""${german}"""${c}${w}\n\nReturn JSON matching this exact schema:\n${XRAY_SCHEMA_TEXT}`;
}

export function composePrompt(english: string, hints?: { cefr?: string; tone?: string; userWeaknesses?: string[] }) {
  const w = hints?.userWeaknesses?.length
    ? `\nLearner weak concepts (favor drill_seeds that target these): ${hints.userWeaknesses.join(", ")}`
    : "";
  const c = hints?.cefr ? `\nLearner CEFR target: ${hints.cefr}` : "";
  const t = hints?.tone ? `\nDesired tone: ${hints.tone}` : "";
  return `English intent: """${english}"""\n\nGenerate the German a native speaker would actually say in daily life, then x-ray its structure.${c}${t}${w}\n\nReturn JSON matching this exact schema. Fill every nested object completely. Do not abbreviate enum values. Do not return drill_seeds as strings.\n${COMPOSE_SCHEMA_TEXT}`;
}

export function checkPrompt(attempt: string, intent?: string) {
  const i = intent ? `\nIntended meaning (English): """${intent}"""` : "";
  return `User attempt (German): """${attempt}"""${i}\n\nDetect every error. If the sentence is fully correct, set is_correct=true and errors=[]. Use concept codes from the taxonomy.\n\nReturn JSON matching this exact schema:\n${CHECK_SCHEMA_TEXT}`;
}

export function phrasePackPrompt(topic: string, opts?: { cefr?: string; count?: number; register?: string }) {
  const c = opts?.cefr ?? "A1-B1";
  const n = opts?.count ?? 20;
  const r = opts?.register ?? "casual";
  return `Generate ${n} German phrases for the topic: "${topic}". Target CEFR mix: ${c}. Default register: ${r}. These MUST be sentences a native speaker actually uses in daily life. Vary phrasings.\n\nReturn JSON matching this exact schema:\n${PHRASE_PACK_SCHEMA_TEXT}`;
}

export function drillsPrompt(opts: {
  conceptCode: string;
  conceptLabel: string;
  recentMistakes?: Array<{ user_input: string; correction: string; explanation: string }>;
  count?: number;
}) {
  const n = opts.count ?? 5;
  const mistakes = opts.recentMistakes?.length
    ? `\n\nLearner's recent failures on this concept:\n${opts.recentMistakes.map((m, i) => `${i + 1}. wrote: "${m.user_input}" — correction: "${m.correction}" — why: ${m.explanation}`).join("\n")}`
    : "";
  return `Generate ${n} micro-drills for the concept "${opts.conceptCode}: ${opts.conceptLabel}". Each drill must directly rehearse this concept using daily-life vocabulary. Vary drill types where natural.${mistakes}\n\nReturn JSON matching this exact schema:\n${DRILLS_SCHEMA_TEXT}`;
}

export const DEFAULT_TOPICS = [
  "ordering food at a restaurant",
  "small talk at work",
  "asking for directions",
  "shopping at a supermarket",
  "doctor's appointment",
  "talking about the weather",
  "phone calls",
  "complaining politely",
  "making plans with friends",
  "talking about feelings",
  "tech and computers",
  "AI and machine learning",
  "software engineering",
  "describing problems",
  "expressing opinions",
  "agreeing and disagreeing",
  "apartment hunting",
  "public transit",
  "money and bills",
  "talking about the past",
  "talking about future plans",
  "casual disagreement",
  "polite formal email",
  "explaining yourself when you didn't understand",
];
