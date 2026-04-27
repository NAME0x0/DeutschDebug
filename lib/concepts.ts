// German grammar concept taxonomy.
// Every learnable rule, pattern, or class is a node here.
// Mistakes and drills tag against these codes so weakness can be measured per concept.

export type ConceptCategory =
  | "case"
  | "gender"
  | "verb-position"
  | "verb-class"
  | "preposition"
  | "adjective-ending"
  | "tense"
  | "mood"
  | "voice"
  | "clause"
  | "compound"
  | "pronoun"
  | "article"
  | "number"
  | "register"
  | "other";

export type Concept = {
  code: string;
  label: string;
  category: ConceptCategory;
  description?: string;
  prerequisites?: string[];
};

export const CONCEPTS: Concept[] = [
  // Cases
  { code: "case.nom", label: "Nominative", category: "case", description: "Subject of the clause." },
  { code: "case.acc", label: "Accusative", category: "case", description: "Direct object." },
  { code: "case.dat", label: "Dative", category: "case", description: "Indirect object / receiver / governed by certain verbs and prepositions." },
  { code: "case.gen", label: "Genitive", category: "case", description: "Possession; formal register." },

  // Articles
  { code: "art.def", label: "Definite article (der/die/das)", category: "article" },
  { code: "art.indef", label: "Indefinite article (ein/eine)", category: "article" },
  { code: "art.poss", label: "Possessive (mein/dein/sein/...)", category: "article" },
  { code: "art.neg", label: "Negative article (kein/keine)", category: "article" },

  // Gender
  { code: "gender.m", label: "Masculine noun", category: "gender" },
  { code: "gender.f", label: "Feminine noun", category: "gender" },
  { code: "gender.n", label: "Neuter noun", category: "gender" },
  { code: "gender.pl", label: "Plural", category: "gender" },

  // Pronouns
  { code: "pron.personal", label: "Personal pronoun", category: "pronoun" },
  { code: "pron.reflexive", label: "Reflexive pronoun (mich/mir/sich)", category: "pronoun" },
  { code: "pron.relative", label: "Relative pronoun (der/die/das/dessen/...)", category: "pronoun" },
  { code: "pron.indef", label: "Indefinite pronoun (man, jemand, etwas, ...)", category: "pronoun" },

  // Verb position
  { code: "vpos.v2", label: "Verb-second (main clause)", category: "verb-position" },
  { code: "vpos.vfinal", label: "Verb-final (subordinate clause)", category: "verb-position" },
  { code: "vpos.bracket", label: "Verb bracket (Satzklammer)", category: "verb-position" },
  { code: "vpos.imperative", label: "Imperative position (verb first)", category: "verb-position" },
  { code: "vpos.question-yn", label: "Yes/no question (verb first)", category: "verb-position" },
  { code: "vpos.question-w", label: "W-question (W-word + verb)", category: "verb-position" },

  // Verb class
  { code: "vclass.separable", label: "Separable-prefix verb (an-, mit-, zurück-, ein-, aus-, ...)", category: "verb-class" },
  { code: "vclass.inseparable", label: "Inseparable-prefix verb (be-, ge-, ent-, er-, ver-, zer-, ...)", category: "verb-class" },
  { code: "vclass.reflexive", label: "Reflexive verb (sich + verb)", category: "verb-class" },
  { code: "vclass.modal", label: "Modal verb (können, müssen, wollen, sollen, dürfen, mögen)", category: "verb-class" },
  { code: "vclass.dative", label: "Dative-only verb (helfen, danken, gefallen, gehören, ...)", category: "verb-class", prerequisites: ["case.dat"] },
  { code: "vclass.acc-dat", label: "Accusative + dative verb (geben, schenken, schicken, ...)", category: "verb-class", prerequisites: ["case.acc", "case.dat"] },
  { code: "vclass.prep-object", label: "Verb with fixed preposition (warten auf, sich freuen über, ...)", category: "verb-class" },
  { code: "vclass.haben-vs-sein", label: "Perfekt auxiliary (haben vs sein)", category: "verb-class" },

  // Prepositions
  { code: "prep.acc", label: "Accusative preposition (für, gegen, ohne, um, durch, bis)", category: "preposition", prerequisites: ["case.acc"] },
  { code: "prep.dat", label: "Dative preposition (mit, nach, bei, von, zu, aus, seit)", category: "preposition", prerequisites: ["case.dat"] },
  { code: "prep.twoway", label: "Two-way preposition (an, auf, in, vor, hinter, über, unter, neben, zwischen)", category: "preposition", prerequisites: ["case.acc", "case.dat"] },
  { code: "prep.gen", label: "Genitive preposition (während, wegen, trotz, ...)", category: "preposition", prerequisites: ["case.gen"] },
  { code: "prep.contraction", label: "Preposition contraction (im, am, zum, zur, beim, ans, ins)", category: "preposition" },

  // Adjective endings
  { code: "adj.strong", label: "Strong adjective ending (no article)", category: "adjective-ending" },
  { code: "adj.weak", label: "Weak adjective ending (after der/die/das)", category: "adjective-ending" },
  { code: "adj.mixed", label: "Mixed adjective ending (after ein/mein/...)", category: "adjective-ending" },
  { code: "adj.pred", label: "Predicative adjective (no ending)", category: "adjective-ending" },

  // Tense
  { code: "tense.present", label: "Präsens", category: "tense" },
  { code: "tense.perfect", label: "Perfekt (haben/sein + Partizip II)", category: "tense" },
  { code: "tense.preterite", label: "Präteritum", category: "tense" },
  { code: "tense.future", label: "Futur I (werden + Infinitiv)", category: "tense" },
  { code: "tense.future2", label: "Futur II", category: "tense" },
  { code: "tense.plusquam", label: "Plusquamperfekt", category: "tense" },

  // Mood
  { code: "mood.k2", label: "Konjunktiv II (würde / hypothetical)", category: "mood" },
  { code: "mood.k1", label: "Konjunktiv I (reported speech)", category: "mood" },
  { code: "mood.imp", label: "Imperative", category: "mood" },

  // Voice
  { code: "voice.passive", label: "Passive (werden + Partizip II)", category: "voice" },
  { code: "voice.passive-state", label: "Stative passive (sein + Partizip II)", category: "voice" },

  // Clauses
  { code: "clause.weil", label: "weil-clause (verb to end)", category: "clause", prerequisites: ["vpos.vfinal"] },
  { code: "clause.dass", label: "dass-clause", category: "clause", prerequisites: ["vpos.vfinal"] },
  { code: "clause.wenn", label: "wenn / als (when/if)", category: "clause" },
  { code: "clause.obwohl", label: "obwohl (although)", category: "clause" },
  { code: "clause.relative", label: "Relative clause", category: "clause", prerequisites: ["pron.relative"] },
  { code: "clause.indirect-q", label: "Indirect question (ob / wo / wie)", category: "clause" },
  { code: "clause.zu-inf", label: "zu + infinitive (um zu / ohne zu / anstatt zu)", category: "clause" },
  { code: "clause.coord", label: "Coordinating conjunction (und, aber, denn, oder, sondern)", category: "clause" },
  { code: "clause.deshalb", label: "Adverbial connector inversion (deshalb, deswegen, trotzdem, ...)", category: "clause" },

  // Compounds
  { code: "compound.noun", label: "Noun compound (Krankenhaus = krank + Haus)", category: "compound" },
  { code: "compound.prefix-verb", label: "Prefix verb family (kommen → ankommen, mitkommen, ...)", category: "compound" },

  // Number
  { code: "number.plural-rules", label: "Plural formation patterns", category: "number" },

  // Register
  { code: "register.formal", label: "Formal register (Sie / höflich)", category: "register" },
  { code: "register.casual", label: "Casual register (du / mündlich)", category: "register" },

  // Other commonly drilled patterns
  { code: "neg.kein-vs-nicht", label: "kein vs nicht", category: "other" },
  { code: "wo.wohin.woher", label: "wo / wohin / woher", category: "other" },
  { code: "thereto", label: "darauf / damit / davon (da + preposition)", category: "other" },
  { code: "manmaybe", label: "man (impersonal pronoun)", category: "other" },
  { code: "esgibt", label: "es gibt (there is/are)", category: "other" },
  { code: "comparative", label: "Comparative & superlative", category: "other" },
  { code: "wordorder.tekamolo", label: "Mid-field order (Te-Ka-Mo-Lo: time, cause, manner, place)", category: "other" },
  { code: "particles", label: "Modal particles (doch, mal, ja, halt, eben, schon)", category: "other" },
];

export const CONCEPT_BY_CODE: Map<string, Concept> = new Map(CONCEPTS.map((c) => [c.code, c]));
export const CONCEPT_CODES: Set<string> = new Set(CONCEPTS.map((c) => c.code));

export function getConcept(code: string): Concept | undefined {
  return CONCEPT_BY_CODE.get(code);
}

export function categoryColor(category: ConceptCategory): string {
  switch (category) {
    case "case": return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40";
    case "gender": return "bg-pink-500/15 text-pink-300 border-pink-500/40";
    case "verb-position": return "bg-amber-500/15 text-amber-300 border-amber-500/40";
    case "verb-class": return "bg-orange-500/15 text-orange-300 border-orange-500/40";
    case "preposition": return "bg-sky-500/15 text-sky-300 border-sky-500/40";
    case "adjective-ending": return "bg-violet-500/15 text-violet-300 border-violet-500/40";
    case "tense": return "bg-blue-500/15 text-blue-300 border-blue-500/40";
    case "mood": return "bg-indigo-500/15 text-indigo-300 border-indigo-500/40";
    case "voice": return "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/40";
    case "clause": return "bg-teal-500/15 text-teal-300 border-teal-500/40";
    case "compound": return "bg-lime-500/15 text-lime-300 border-lime-500/40";
    case "pronoun": return "bg-rose-500/15 text-rose-300 border-rose-500/40";
    case "article": return "bg-cyan-500/15 text-cyan-300 border-cyan-500/40";
    default: return "bg-zinc-500/15 text-zinc-300 border-zinc-500/40";
  }
}
