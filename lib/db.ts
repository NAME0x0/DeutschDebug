import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import { SCHEMA_SQL } from "./schema";
import { CONCEPTS } from "./concepts";

const dbPath = process.env.DEUTSCH_DB_PATH ?? path.join(process.cwd(), "data", "deutsch.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

let _db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (_db) return _db;
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  ensureSchema(db);
  _db = db;
  return db;
}

function ensureSchema(db: DatabaseSync): void {
  db.exec(SCHEMA_SQL);
  // Seed concepts (idempotent).
  const upsert = db.prepare(
    `INSERT INTO concepts (code, label, category, description, prerequisites)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(code) DO UPDATE SET
       label = excluded.label,
       category = excluded.category,
       description = excluded.description,
       prerequisites = excluded.prerequisites`
  );
  const seedStrength = db.prepare(
    `INSERT OR IGNORE INTO concept_strength (concept_code) VALUES (?)`
  );
  db.exec("BEGIN");
  try {
    for (const c of CONCEPTS) {
      upsert.run(c.code, c.label, c.category, c.description ?? "", JSON.stringify(c.prerequisites ?? []));
      seedStrength.run(c.code);
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function tx<T>(fn: () => T): T {
  const db = getDb();
  db.exec("BEGIN");
  try {
    const r = fn();
    db.exec("COMMIT");
    return r;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
