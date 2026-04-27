import crypto from "node:crypto";
import { getDb, tx } from "./db";
import { newCardRow, reviewRow, type FsrsRow, type Grade } from "./fsrs";
import { CONCEPT_CODES } from "./concepts";

export function hashText(text: string): string {
  return crypto.createHash("sha256").update(text.trim().toLowerCase()).digest("hex");
}

function filterValidConcepts(codes: string[]): string[] {
  return codes.filter((c) => CONCEPT_CODES.has(c));
}

// ------------------- Sentences & analyses -------------------

export function upsertSentence(text: string, source = "user"): number {
  const db = getDb();
  const hash = hashText(text);
  const existing = db.prepare("SELECT id FROM sentences WHERE hash = ?").get(hash) as { id: number } | undefined;
  if (existing) return existing.id;
  const r = db.prepare(
    "INSERT INTO sentences (text, hash, source, created_at) VALUES (?, ?, ?, ?)"
  ).run(text, hash, source, Date.now());
  return Number(r.lastInsertRowid);
}

export function saveAnalysis(opts: {
  sentence_id: number;
  kind: "xray" | "compose";
  english_input?: string | null;
  payload: unknown;
  model: string;
}): number {
  const db = getDb();
  const r = db.prepare(
    `INSERT INTO analyses (sentence_id, kind, english_input, payload, model, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    opts.sentence_id,
    opts.kind,
    opts.english_input ?? null,
    JSON.stringify(opts.payload),
    opts.model,
    Date.now()
  );
  return Number(r.lastInsertRowid);
}

export type AnalysisRow = {
  id: number;
  kind: string;
  english_input: string | null;
  payload: string;
  model: string;
  created_at: number;
  german: string;
};

export function listAnalyses(opts: { kind?: "xray" | "compose"; limit?: number } = {}): AnalysisRow[] {
  const db = getDb();
  const limit = opts.limit ?? 50;
  if (opts.kind) {
    return db.prepare(
      `SELECT a.id, a.kind, a.english_input, a.payload, a.model, a.created_at, s.text AS german
       FROM analyses a JOIN sentences s ON s.id = a.sentence_id
       WHERE a.kind = ? ORDER BY a.created_at DESC LIMIT ?`
    ).all(opts.kind, limit) as AnalysisRow[];
  }
  return db.prepare(
    `SELECT a.id, a.kind, a.english_input, a.payload, a.model, a.created_at, s.text AS german
     FROM analyses a JOIN sentences s ON s.id = a.sentence_id
     ORDER BY a.created_at DESC LIMIT ?`
  ).all(limit) as AnalysisRow[];
}

// ------------------- Vocab -------------------

export type VocabUpsert = {
  lemma: string;
  pos: string;
  gender?: string | null;
  plural?: string | null;
  valency?: string | null;
  meaning_en?: string | null;
  cognate_hint?: string | null;
};

export function upsertVocab(items: VocabUpsert[]): void {
  if (!items.length) return;
  const db = getDb();
  const get = db.prepare("SELECT id FROM vocab WHERE lemma = ? AND pos = ?");
  const ins = db.prepare(
    `INSERT INTO vocab (lemma, pos, gender, plural, valency, meaning_en, cognate_hint, encounters, first_seen, last_seen)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
  );
  const upd = db.prepare(
    `UPDATE vocab SET encounters = encounters + 1, last_seen = ?,
       gender = COALESCE(gender, ?),
       plural = COALESCE(plural, ?),
       valency = COALESCE(valency, ?),
       meaning_en = COALESCE(meaning_en, ?),
       cognate_hint = COALESCE(cognate_hint, ?)
     WHERE id = ?`
  );
  tx(() => {
    const now = Date.now();
    for (const it of items) {
      if (!it.lemma) continue;
      const existing = get.get(it.lemma, it.pos) as { id: number } | undefined;
      if (existing) {
        upd.run(
          now,
          it.gender ?? null,
          it.plural ?? null,
          it.valency ?? null,
          it.meaning_en ?? null,
          it.cognate_hint ?? null,
          existing.id
        );
      } else {
        ins.run(
          it.lemma,
          it.pos,
          it.gender ?? null,
          it.plural ?? null,
          it.valency ?? null,
          it.meaning_en ?? null,
          it.cognate_hint ?? null,
          now,
          now
        );
      }
    }
  });
}

export function listVocab(opts: { limit?: number; pos?: string; search?: string } = {}) {
  const db = getDb();
  const limit = opts.limit ?? 200;
  const where: string[] = [];
  const params: (string | number | null)[] = [];
  if (opts.pos) {
    where.push("pos = ?");
    params.push(opts.pos);
  }
  if (opts.search) {
    where.push("lemma LIKE ?");
    params.push(`%${opts.search}%`);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  return db.prepare(`SELECT * FROM vocab ${w} ORDER BY last_seen DESC LIMIT ?`).all(...params, limit) as Array<{
    id: number;
    lemma: string;
    pos: string;
    gender: string | null;
    plural: string | null;
    valency: string | null;
    meaning_en: string | null;
    cognate_hint: string | null;
    encounters: number;
    first_seen: number;
    last_seen: number;
  }>;
}

export function vocabStats() {
  const db = getDb();
  const total = (db.prepare("SELECT COUNT(*) AS n FROM vocab").get() as { n: number }).n;
  const nouns = (db.prepare("SELECT COUNT(*) AS n FROM vocab WHERE pos = 'noun'").get() as { n: number }).n;
  const verbs = (db.prepare("SELECT COUNT(*) AS n FROM vocab WHERE pos = 'verb'").get() as { n: number }).n;
  return { total, nouns, verbs };
}

// ------------------- Concept strength -------------------

export function bumpConceptStrength(code: string, kind: "encounter" | "fail" | "success"): void {
  if (!CONCEPT_CODES.has(code)) return;
  const db = getDb();
  db.prepare("INSERT OR IGNORE INTO concept_strength (concept_code) VALUES (?)").run(code);
  const col = kind === "encounter" ? "encounters" : kind === "fail" ? "failures" : "successes";
  db.prepare(`UPDATE concept_strength SET ${col} = ${col} + 1, last_seen = ? WHERE concept_code = ?`).run(Date.now(), code);
}

export function weakConcepts(limit = 12) {
  const db = getDb();
  return db.prepare(
    `SELECT cs.concept_code AS code, c.label, c.category, cs.encounters, cs.failures, cs.successes, cs.last_seen,
            CASE WHEN (cs.failures + cs.successes) = 0 THEN 0
                 ELSE CAST(cs.failures AS REAL) / (cs.failures + cs.successes) END AS failure_rate
     FROM concept_strength cs JOIN concepts c ON c.code = cs.concept_code
     WHERE cs.failures > 0 OR cs.encounters >= 3
     ORDER BY (CAST(cs.failures AS REAL) / (cs.failures + cs.successes + 1)) DESC, cs.failures DESC, cs.encounters DESC
     LIMIT ?`
  ).all(limit) as Array<{
    code: string;
    label: string;
    category: string;
    encounters: number;
    failures: number;
    successes: number;
    last_seen: number | null;
    failure_rate: number;
  }>;
}

export function allConceptStrength() {
  const db = getDb();
  return db.prepare(
    `SELECT cs.concept_code AS code, c.label, c.category, cs.encounters, cs.failures, cs.successes, cs.last_seen
     FROM concept_strength cs JOIN concepts c ON c.code = cs.concept_code
     ORDER BY c.category, c.label`
  ).all() as Array<{
    code: string;
    label: string;
    category: string;
    encounters: number;
    failures: number;
    successes: number;
    last_seen: number | null;
  }>;
}

// ------------------- Mistakes -------------------

export type MistakeRow = {
  id: number;
  user_input: string;
  correction: string;
  context: string | null;
  error_type: string;
  explanation: string;
  severity: string;
  source: string;
  created_at: number;
  concept_codes: string[];
} & FsrsRow;

export function addMistake(opts: {
  user_input: string;
  correction: string;
  context?: string | null;
  error_type: string;
  explanation: string;
  severity?: "low" | "medium" | "high";
  source: "compose" | "xray" | "drill" | "manual" | "check";
  concept_codes: string[];
}): number {
  const db = getDb();
  const card = newCardRow();
  const r = db.prepare(
    `INSERT INTO mistakes (user_input, correction, context, error_type, explanation, severity, source, created_at,
                           fsrs_state, fsrs_difficulty, fsrs_stability, fsrs_reps, fsrs_lapses, fsrs_due, fsrs_last_review)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    opts.user_input,
    opts.correction,
    opts.context ?? null,
    opts.error_type,
    opts.explanation,
    opts.severity ?? "medium",
    opts.source,
    Date.now(),
    card.fsrs_state,
    card.fsrs_difficulty,
    card.fsrs_stability,
    card.fsrs_reps,
    card.fsrs_lapses,
    card.fsrs_due,
    card.fsrs_last_review
  );
  const id = Number(r.lastInsertRowid);
  const link = db.prepare("INSERT OR IGNORE INTO mistake_concepts (mistake_id, concept_code) VALUES (?, ?)");
  for (const code of filterValidConcepts(opts.concept_codes)) {
    link.run(id, code);
    bumpConceptStrength(code, "fail");
  }
  return id;
}

export function getMistake(id: number): MistakeRow | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM mistakes WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const codes = (db.prepare("SELECT concept_code FROM mistake_concepts WHERE mistake_id = ?").all(id) as Array<{ concept_code: string }>).map((x) => x.concept_code);
  return { ...row, concept_codes: codes } as MistakeRow;
}

export function listMistakes(opts: {
  limit?: number;
  due_only?: boolean;
  concept?: string;
  search?: string;
} = {}): MistakeRow[] {
  const db = getDb();
  const limit = opts.limit ?? 100;
  const where: string[] = [];
  const params: (string | number | null)[] = [];
  if (opts.due_only) {
    where.push("m.fsrs_due <= ?");
    params.push(Date.now());
  }
  if (opts.concept) {
    where.push("m.id IN (SELECT mistake_id FROM mistake_concepts WHERE concept_code = ?)");
    params.push(opts.concept);
  }
  if (opts.search) {
    where.push("(m.user_input LIKE ? OR m.correction LIKE ? OR m.explanation LIKE ?)");
    const s = `%${opts.search}%`;
    params.push(s, s, s);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const order = opts.due_only ? "m.fsrs_due ASC" : "m.created_at DESC";
  const rows = db.prepare(`SELECT m.* FROM mistakes m ${w} ORDER BY ${order} LIMIT ?`).all(...params, limit) as Array<Record<string, unknown>>;
  const conceptStmt = db.prepare("SELECT concept_code FROM mistake_concepts WHERE mistake_id = ?");
  return rows.map((r) => ({
    ...r,
    concept_codes: (conceptStmt.all(r.id as number) as Array<{ concept_code: string }>).map((x) => x.concept_code),
  })) as MistakeRow[];
}

export function reviewMistake(id: number, grade: Grade): MistakeRow | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM mistakes WHERE id = ?").get(id) as FsrsRow | undefined;
  if (!row) return null;
  const updated = reviewRow(row, grade);
  db.prepare(
    `UPDATE mistakes SET fsrs_state = ?, fsrs_difficulty = ?, fsrs_stability = ?,
        fsrs_reps = ?, fsrs_lapses = ?, fsrs_due = ?, fsrs_last_review = ?
     WHERE id = ?`
  ).run(
    updated.fsrs_state,
    updated.fsrs_difficulty,
    updated.fsrs_stability,
    updated.fsrs_reps,
    updated.fsrs_lapses,
    updated.fsrs_due,
    updated.fsrs_last_review,
    id
  );
  const codes = (db.prepare("SELECT concept_code FROM mistake_concepts WHERE mistake_id = ?").all(id) as Array<{ concept_code: string }>).map((x) => x.concept_code);
  for (const c of codes) {
    bumpConceptStrength(c, grade === "again" ? "fail" : "success");
  }
  return getMistake(id);
}

export function deleteMistake(id: number): void {
  const db = getDb();
  db.prepare("DELETE FROM mistakes WHERE id = ?").run(id);
}

export function mistakesStats() {
  const db = getDb();
  const total = (db.prepare("SELECT COUNT(*) AS n FROM mistakes").get() as { n: number }).n;
  const due = (db.prepare("SELECT COUNT(*) AS n FROM mistakes WHERE fsrs_due <= ?").get(Date.now()) as { n: number }).n;
  const newCount = (db.prepare("SELECT COUNT(*) AS n FROM mistakes WHERE fsrs_state = 0").get() as { n: number }).n;
  const reviewCount = (db.prepare("SELECT COUNT(*) AS n FROM mistakes WHERE fsrs_state = 2").get() as { n: number }).n;
  return { total, due, new: newCount, review: reviewCount };
}

// ------------------- Phrases -------------------

export type PhraseInsert = {
  german: string;
  english: string;
  topic: string;
  register?: string;
  cefr?: string | null;
  notes?: string | null;
};

export function addPhrases(items: PhraseInsert[]): number {
  if (!items.length) return 0;
  const db = getDb();
  const ins = db.prepare(
    `INSERT OR IGNORE INTO phrases (german, english, topic, register, cefr, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  let inserted = 0;
  tx(() => {
    for (const it of items) {
      const r = ins.run(it.german, it.english, it.topic, it.register ?? "neutral", it.cefr ?? null, it.notes ?? null, Date.now());
      if (Number(r.changes) > 0) inserted++;
    }
  });
  return inserted;
}

export function listPhrases(opts: { topic?: string; cefr?: string; limit?: number } = {}) {
  const db = getDb();
  const where: string[] = [];
  const params: (string | number | null)[] = [];
  if (opts.topic) {
    where.push("topic = ?");
    params.push(opts.topic);
  }
  if (opts.cefr) {
    where.push("cefr = ?");
    params.push(opts.cefr);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  return db.prepare(`SELECT * FROM phrases ${w} ORDER BY created_at DESC LIMIT ?`).all(...params, opts.limit ?? 200) as Array<{
    id: number;
    german: string;
    english: string;
    topic: string;
    register: string;
    cefr: string | null;
    notes: string | null;
    created_at: number;
  }>;
}

export function listTopics() {
  const db = getDb();
  return db.prepare("SELECT topic, COUNT(*) AS count FROM phrases GROUP BY topic ORDER BY count DESC").all() as Array<{ topic: string; count: number }>;
}

// ------------------- Drills -------------------

export type DrillRow = {
  id: number;
  type: string;
  prompt: string;
  answer: string;
  alternatives: string;
  rationale: string | null;
  concept_code: string | null;
  source_mistake_id: number | null;
  created_at: number;
} & FsrsRow;

export function addDrill(opts: {
  type: string;
  prompt: string;
  answer: string;
  alternatives?: string[];
  rationale?: string | null;
  concept_code?: string | null;
  source_mistake_id?: number | null;
}): number {
  const db = getDb();
  const card = newCardRow();
  const r = db.prepare(
    `INSERT INTO drills (type, prompt, answer, alternatives, rationale, concept_code, source_mistake_id, created_at,
                         fsrs_state, fsrs_difficulty, fsrs_stability, fsrs_reps, fsrs_lapses, fsrs_due, fsrs_last_review)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    opts.type,
    opts.prompt,
    opts.answer,
    JSON.stringify(opts.alternatives ?? []),
    opts.rationale ?? null,
    opts.concept_code ?? null,
    opts.source_mistake_id ?? null,
    Date.now(),
    card.fsrs_state,
    card.fsrs_difficulty,
    card.fsrs_stability,
    card.fsrs_reps,
    card.fsrs_lapses,
    card.fsrs_due,
    card.fsrs_last_review
  );
  return Number(r.lastInsertRowid);
}

export function listDrills(opts: { due_only?: boolean; concept?: string; limit?: number } = {}): DrillRow[] {
  const db = getDb();
  const where: string[] = [];
  const params: (string | number | null)[] = [];
  if (opts.due_only) {
    where.push("fsrs_due <= ?");
    params.push(Date.now());
  }
  if (opts.concept) {
    where.push("concept_code = ?");
    params.push(opts.concept);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const order = opts.due_only ? "fsrs_due ASC" : "created_at DESC";
  return db.prepare(`SELECT * FROM drills ${w} ORDER BY ${order} LIMIT ?`).all(...params, opts.limit ?? 100) as DrillRow[];
}

export function reviewDrill(id: number, grade: Grade): DrillRow | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM drills WHERE id = ?").get(id) as DrillRow | undefined;
  if (!row) return null;
  const updated = reviewRow(row, grade);
  db.prepare(
    `UPDATE drills SET fsrs_state = ?, fsrs_difficulty = ?, fsrs_stability = ?,
        fsrs_reps = ?, fsrs_lapses = ?, fsrs_due = ?, fsrs_last_review = ?
     WHERE id = ?`
  ).run(
    updated.fsrs_state,
    updated.fsrs_difficulty,
    updated.fsrs_stability,
    updated.fsrs_reps,
    updated.fsrs_lapses,
    updated.fsrs_due,
    updated.fsrs_last_review,
    id
  );
  if (row.concept_code) bumpConceptStrength(row.concept_code, grade === "again" ? "fail" : "success");
  return db.prepare("SELECT * FROM drills WHERE id = ?").get(id) as DrillRow;
}

export function drillsStats() {
  const db = getDb();
  const total = (db.prepare("SELECT COUNT(*) AS n FROM drills").get() as { n: number }).n;
  const due = (db.prepare("SELECT COUNT(*) AS n FROM drills WHERE fsrs_due <= ?").get(Date.now()) as { n: number }).n;
  return { total, due };
}

// ------------------- Settings -------------------

export function getSetting(key: string): string | null {
  const db = getDb();
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined;
  return row?.value ?? null;
}

export function setSetting(key: string, value: string): void {
  const db = getDb();
  db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(key, value);
}

// ------------------- Combined -------------------

export function dashboardStats() {
  return {
    mistakes: mistakesStats(),
    drills: drillsStats(),
    vocab: vocabStats(),
    weak: weakConcepts(8),
  };
}
