// SQLite schema. Embedded as a string so node:sqlite can apply it on first boot
// without filesystem dependencies at runtime.

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS concepts (
  code TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  prerequisites TEXT
);

CREATE TABLE IF NOT EXISTS sentences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  hash TEXT NOT NULL UNIQUE,
  source TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sentences_hash ON sentences(hash);

CREATE TABLE IF NOT EXISTS analyses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sentence_id INTEGER NOT NULL,
  kind TEXT NOT NULL,
  english_input TEXT,
  payload TEXT NOT NULL,
  model TEXT,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (sentence_id) REFERENCES sentences(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_analyses_sentence ON analyses(sentence_id);
CREATE INDEX IF NOT EXISTS idx_analyses_kind ON analyses(kind);

CREATE TABLE IF NOT EXISTS vocab (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lemma TEXT NOT NULL,
  pos TEXT NOT NULL,
  gender TEXT,
  plural TEXT,
  valency TEXT,
  meaning_en TEXT,
  cognate_hint TEXT,
  encounters INTEGER NOT NULL DEFAULT 0,
  first_seen INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  UNIQUE(lemma, pos)
);
CREATE INDEX IF NOT EXISTS idx_vocab_lemma ON vocab(lemma);
CREATE INDEX IF NOT EXISTS idx_vocab_last_seen ON vocab(last_seen);

CREATE TABLE IF NOT EXISTS mistakes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_input TEXT NOT NULL,
  correction TEXT NOT NULL,
  context TEXT,
  error_type TEXT NOT NULL,
  explanation TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  source TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  fsrs_state INTEGER NOT NULL DEFAULT 0,
  fsrs_difficulty REAL NOT NULL DEFAULT 0,
  fsrs_stability REAL NOT NULL DEFAULT 0,
  fsrs_reps INTEGER NOT NULL DEFAULT 0,
  fsrs_lapses INTEGER NOT NULL DEFAULT 0,
  fsrs_due INTEGER NOT NULL,
  fsrs_last_review INTEGER
);
CREATE INDEX IF NOT EXISTS idx_mistakes_due ON mistakes(fsrs_due);
CREATE INDEX IF NOT EXISTS idx_mistakes_error_type ON mistakes(error_type);
CREATE INDEX IF NOT EXISTS idx_mistakes_created ON mistakes(created_at);

CREATE TABLE IF NOT EXISTS mistake_concepts (
  mistake_id INTEGER NOT NULL,
  concept_code TEXT NOT NULL,
  PRIMARY KEY (mistake_id, concept_code),
  FOREIGN KEY (mistake_id) REFERENCES mistakes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS concept_strength (
  concept_code TEXT PRIMARY KEY,
  encounters INTEGER NOT NULL DEFAULT 0,
  failures INTEGER NOT NULL DEFAULT 0,
  successes INTEGER NOT NULL DEFAULT 0,
  last_seen INTEGER
);

CREATE TABLE IF NOT EXISTS phrases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  german TEXT NOT NULL,
  english TEXT NOT NULL,
  topic TEXT NOT NULL,
  register TEXT NOT NULL DEFAULT 'neutral',
  cefr TEXT,
  notes TEXT,
  created_at INTEGER NOT NULL,
  UNIQUE(german, topic)
);
CREATE INDEX IF NOT EXISTS idx_phrases_topic ON phrases(topic);
CREATE INDEX IF NOT EXISTS idx_phrases_cefr ON phrases(cefr);

CREATE TABLE IF NOT EXISTS drills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  prompt TEXT NOT NULL,
  answer TEXT NOT NULL,
  alternatives TEXT,
  rationale TEXT,
  concept_code TEXT,
  source_mistake_id INTEGER,
  created_at INTEGER NOT NULL,
  fsrs_state INTEGER NOT NULL DEFAULT 0,
  fsrs_difficulty REAL NOT NULL DEFAULT 0,
  fsrs_stability REAL NOT NULL DEFAULT 0,
  fsrs_reps INTEGER NOT NULL DEFAULT 0,
  fsrs_lapses INTEGER NOT NULL DEFAULT 0,
  fsrs_due INTEGER NOT NULL,
  fsrs_last_review INTEGER,
  FOREIGN KEY (source_mistake_id) REFERENCES mistakes(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_drills_due ON drills(fsrs_due);
CREATE INDEX IF NOT EXISTS idx_drills_concept ON drills(concept_code);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;
