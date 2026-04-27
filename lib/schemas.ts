import { z } from "zod";

// Enums
export const Case = z.enum(["nom", "acc", "dat", "gen"]);
export const Gender = z.enum(["m", "f", "n", "pl"]);
export const Pos = z.enum([
  "noun", "verb", "adj", "adv", "prep", "conj", "pron", "art", "num", "particle", "interjection",
]);
export const ClauseType = z.enum(["main", "subordinate", "relative", "infinitive", "coordinated"]);
export const Role = z.enum([
  "subject", "direct-object", "indirect-object", "possessor",
  "prepositional", "adverbial", "predicate", "trigger",
  "conjunction", "complementizer", "modifier", "particle",
]);
export const Cefr = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);
export const Severity = z.enum(["low", "medium", "high"]);
export const Register = z.enum(["casual", "neutral", "formal"]);
export const DrillType = z.enum([
  "fill-blank", "case-pick", "translate-en-de", "translate-de-en", "reorder", "explain",
]);

// Helpers — Gemini sometimes returns null where "" or omitted is also fine.
const opt = <T extends z.ZodTypeAny>(s: T) => s.optional().nullable().transform((v) => v ?? null);

const normalizeText = (value: unknown): string => {
  if (typeof value !== "string") return "";
  return value.trim();
};

const normalizeToken = (value: unknown): string => {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase().replace(/[_\s]+/g, "-");
};

const normalizePosInput = (value: unknown): unknown => {
  if (typeof value !== "string") return value;
  switch (value.trim().toLowerCase()) {
    case "preposition":
    case "prep.":
      return "prep";
    case "conjunction":
    case "conj.":
      return "conj";
    case "pronoun":
    case "pron.":
      return "pron";
    case "article":
    case "art.":
      return "art";
    case "adjective":
      return "adj";
    case "adverb":
      return "adv";
    case "numeral":
    case "number":
      return "num";
    case "particle":
      return "particle";
    case "interjection":
      return "interjection";
    default:
      return value.trim().toLowerCase();
  }
};

const normalizeRoleInput = (value: unknown): unknown => {
  if (typeof value !== "string") return value;
  switch (normalizeToken(value)) {
    case "object":
    case "directobject":
      return "direct-object";
    case "indirectobject":
      return "indirect-object";
    case "prepositionalphrase":
    case "prep-object":
    case "preposition":
      return "prepositional";
    case "adverbialphrase":
      return "adverbial";
    case "complementizer":
      return "complementizer";
    case "conjunction":
      return "conjunction";
    case "modifier":
      return "modifier";
    case "particle":
      return "particle";
    case "possessor":
      return "possessor";
    case "predicate":
      return "predicate";
    case "subject":
      return "subject";
    case "trigger":
      return "trigger";
    default:
      return normalizeToken(value);
  }
};

const normalizeClauseTypeInput = (value: unknown): unknown => {
  if (typeof value !== "string") return value;
  switch (normalizeToken(value)) {
    case "main":
    case "main-clause":
      return "main";
    case "subordinate":
    case "subordinate-clause":
    case "dependent":
      return "subordinate";
    case "relative":
    case "relative-clause":
      return "relative";
    case "infinitive":
    case "infinitive-clause":
      return "infinitive";
    case "coordinated":
    case "coordinated-clause":
    case "coordinate":
      return "coordinated";
    default:
      return normalizeToken(value);
  }
};

const normalizeDrillTypeInput = (value: unknown): unknown => {
  if (typeof value !== "string") return value;
  switch (normalizeToken(value)) {
    case "fillblank":
    case "fill-blank":
    case "fill-in-the-blank":
      return "fill-blank";
    case "casepick":
    case "case-pick":
      return "case-pick";
    case "translateende":
    case "translate-en-de":
      return "translate-en-de";
    case "translatede-en":
    case "translate-de-en":
      return "translate-de-en";
    case "reorder":
      return "reorder";
    case "explanation":
    case "explain":
      return "explain";
    default:
      return normalizeToken(value);
  }
};

const RawClauseElement = z.object({
  text: z.string().optional(),
  role: z.preprocess(normalizeRoleInput, Role).optional(),
  case: opt(Case),
  case_reason: opt(z.string()),
  gender: opt(Gender),
  lemma: opt(z.string()),
}).passthrough();

const RawVerbFrame = z.object({
  conjugated: z.string().optional(),
  final: opt(z.string()),
  position: z.number().optional().nullable(),
  notes: opt(z.string()),
}).passthrough();

const RawCompoundPart = z.object({
  text: z.string().optional(),
  meaning: z.string().optional(),
}).passthrough();

const RawVocabItem = z.object({
  surface: z.string().optional(),
  lemma: z.string().optional(),
  pos: z.preprocess(normalizePosInput, Pos).optional(),
  gender: opt(Gender),
  plural: opt(z.string()),
  valency: opt(z.string()),
  meaning_en: z.string().optional(),
  cognate_hint: opt(z.string()),
}).passthrough();

const RawClause = z.object({
  type: z.preprocess(normalizeClauseTypeInput, ClauseType).optional(),
  text: z.string().optional(),
  verb_frame: RawVerbFrame.optional(),
  elements: z.array(RawClauseElement).optional(),
}).passthrough();

const RawCompound = z.object({
  surface: z.string().optional(),
  parts: z.array(RawCompoundPart).optional(),
  head: z.string().optional(),
  meaning: z.string().optional(),
}).passthrough();

const RawThoughtShape = z.object({
  english: z.string().optional(),
  german: z.string().optional(),
  difference: z.string().optional(),
}).passthrough();

const RawDrillSeed = z.union([
  z.string(),
  z.object({
    type: z.preprocess(normalizeDrillTypeInput, DrillType).optional(),
    prompt: z.string().optional(),
    answer: z.string().optional(),
    alternatives: z.array(z.string()).optional(),
    concept_code: opt(z.string()),
    rationale: opt(z.string()),
  }).passthrough(),
]);

const RawPotentialPitfall = z.object({
  description: z.string().optional(),
  concept_code: opt(z.string()),
}).passthrough();

export const VocabItem = RawVocabItem.transform((item) => ({
  surface: normalizeText(item.surface) || normalizeText(item.lemma),
  lemma: normalizeText(item.lemma) || normalizeText(item.surface),
  pos: item.pos ?? "noun",
  gender: item.gender ?? null,
  plural: item.plural ?? null,
  valency: item.valency ?? null,
  meaning_en: normalizeText(item.meaning_en),
  cognate_hint: item.cognate_hint ?? null,
}));
export type TVocabItem = z.infer<typeof VocabItem>;

export const ClauseElement = RawClauseElement.transform((element) => ({
  text: normalizeText(element.text),
  role: element.role ?? "modifier",
  case: element.case ?? null,
  case_reason: element.case_reason ?? null,
  gender: element.gender ?? null,
  lemma: element.lemma ?? null,
}));
export type TClauseElement = z.infer<typeof ClauseElement>;

export const VerbFrame = RawVerbFrame.transform((frame) => ({
  conjugated: normalizeText(frame.conjugated),
  final: frame.final ?? null,
  position: typeof frame.position === "number" && Number.isFinite(frame.position) ? frame.position : null,
  notes: frame.notes ?? null,
}));

export const Clause = RawClause.transform((clause) => ({
  type: clause.type ?? "main",
  text: normalizeText(clause.text),
  verb_frame: VerbFrame.parse(clause.verb_frame ?? {}),
  elements: (clause.elements ?? [])
    .map((element) => ClauseElement.parse(element))
    .filter((element) => element.text || element.lemma || element.case_reason || element.role !== "modifier"),
}));
export type TClause = z.infer<typeof Clause>;

export const Compound = RawCompound.transform((compound) => ({
  surface: normalizeText(compound.surface),
  parts: (compound.parts ?? [])
    .map((part) => ({
      text: normalizeText(part.text),
      meaning: normalizeText(part.meaning),
    }))
    .filter((part) => part.text || part.meaning),
  head: normalizeText(compound.head),
  meaning: normalizeText(compound.meaning),
}));
export type TCompound = z.infer<typeof Compound>;

export const ThoughtShape = RawThoughtShape.transform((shape) => ({
  english: normalizeText(shape.english),
  german: normalizeText(shape.german),
  difference: normalizeText(shape.difference),
}));
export type TThoughtShape = z.infer<typeof ThoughtShape>;

export const DrillSeed = RawDrillSeed.transform((seed) => {
  if (typeof seed === "string") {
    const text = normalizeText(seed);
    return {
      type: "explain" as const,
      prompt: text,
      answer: text,
      alternatives: [],
      concept_code: null,
      rationale: null,
    };
  }
  return {
    type: seed.type ?? "explain",
    prompt: normalizeText(seed.prompt),
    answer: normalizeText(seed.answer),
    alternatives: seed.alternatives ?? [],
    concept_code: seed.concept_code ?? null,
    rationale: seed.rationale ?? null,
  };
});
export type TDrillSeed = z.infer<typeof DrillSeed>;

export const XRayResponse = z.object({
  input: z.string(),
  natural_translation: z.string(),
  literal_translation: z.string(),
  clauses: z.array(Clause).default([]),
  vocabulary: z.array(VocabItem).default([]),
  compounds: z.array(Compound).default([]),
  thought_shape: ThoughtShape,
  concept_codes: z.array(z.string()).default([]),
  drill_seeds: z.array(DrillSeed).default([]),
  difficulty_cefr: opt(Cefr),
  notes: opt(z.string()),
});
export type TXRayResponse = z.infer<typeof XRayResponse>;

export const ComposeResponse = z.object({
  english_input: z.string(),
  german_natural: z.string(),
  german_literal: z.string(),
  alternates: z.array(z.string()).default([]),
  clauses: z.array(Clause).default([]),
  vocabulary: z.array(VocabItem).default([]),
  compounds: z.array(Compound).default([]),
  thought_shape: ThoughtShape,
  concept_codes: z.array(z.string()).default([]),
  drill_seeds: z.array(DrillSeed).default([]),
  potential_pitfalls: z.array(z.object({
    description: z.string(),
    concept_code: opt(z.string()),
  })).default([]),
  cefr_target: opt(Cefr),
  notes: opt(z.string()),
});
export type TComposeResponse = z.infer<typeof ComposeResponse>;

type AnalysisPayload = {
  clauses: TClause[];
  vocabulary: TVocabItem[];
  compounds: TCompound[];
  drill_seeds: TDrillSeed[];
};

function hasText(value: string | null | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function hasMeaningfulClause(clause: TClause): boolean {
  return hasText(clause.text) || hasText(clause.verb_frame.conjugated) || hasText(clause.verb_frame.final) || clause.elements.length > 0;
}

function hasMeaningfulVocab(item: TVocabItem): boolean {
  return hasText(item.surface) || hasText(item.lemma) || hasText(item.meaning_en);
}

function hasMeaningfulCompound(item: TCompound): boolean {
  return hasText(item.surface) || hasText(item.meaning) || item.parts.length > 0;
}

function hasMeaningfulDrillSeed(item: TDrillSeed): boolean {
  return hasText(item.prompt) || hasText(item.answer);
}

export function normalizeAnalysisPayload<T extends AnalysisPayload>(data: T): T {
  return {
    ...data,
    clauses: data.clauses.filter(hasMeaningfulClause),
    vocabulary: data.vocabulary.filter(hasMeaningfulVocab),
    compounds: data.compounds.filter(hasMeaningfulCompound),
    drill_seeds: data.drill_seeds.filter(hasMeaningfulDrillSeed),
  };
}

export const CheckResponse = z.object({
  user_input: z.string(),
  is_correct: z.boolean(),
  corrected: z.string(),
  errors: z.array(z.object({
    span: z.string(),
    error_type: z.string(),
    explanation: z.string(),
    fix: z.string(),
    concept_codes: z.array(z.string()).default([]),
    severity: Severity,
  })).default([]),
  improved_alternative: opt(z.string()),
  notes: opt(z.string()),
});
export type TCheckResponse = z.infer<typeof CheckResponse>;

export const PhrasePackResponse = z.object({
  topic: z.string(),
  phrases: z.array(z.object({
    german: z.string(),
    english: z.string(),
    register: Register,
    cefr: Cefr,
    notes: opt(z.string()),
  })),
});
export type TPhrasePackResponse = z.infer<typeof PhrasePackResponse>;

export const DrillBatchResponse = z.object({
  drills: z.array(DrillSeed),
});
export type TDrillBatchResponse = z.infer<typeof DrillBatchResponse>;
