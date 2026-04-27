import {
  fsrs,
  generatorParameters,
  Rating,
  createEmptyCard,
  type Card,
  type Grade as FsrsGrade,
  State,
} from "ts-fsrs";

const params = generatorParameters({ enable_fuzz: true, enable_short_term: true });
export const FSRS = fsrs(params);

export type Grade = "again" | "hard" | "good" | "easy";

export type FsrsRow = {
  fsrs_state: number;
  fsrs_difficulty: number;
  fsrs_stability: number;
  fsrs_reps: number;
  fsrs_lapses: number;
  fsrs_due: number;
  fsrs_last_review: number | null;
};

export function rowToCard(row: FsrsRow): Card {
  return {
    due: new Date(row.fsrs_due),
    stability: row.fsrs_stability,
    difficulty: row.fsrs_difficulty,
    elapsed_days: 0,
    scheduled_days: 0,
    reps: row.fsrs_reps,
    lapses: row.fsrs_lapses,
    state: row.fsrs_state as State,
    last_review: row.fsrs_last_review ? new Date(row.fsrs_last_review) : undefined,
  };
}

export function cardToRow(card: Card): FsrsRow {
  return {
    fsrs_state: card.state as unknown as number,
    fsrs_difficulty: card.difficulty,
    fsrs_stability: card.stability,
    fsrs_reps: card.reps,
    fsrs_lapses: card.lapses,
    fsrs_due: card.due.getTime(),
    fsrs_last_review: card.last_review ? card.last_review.getTime() : null,
  };
}

export function newCardRow(now: Date | number = new Date()): FsrsRow {
  return cardToRow(createEmptyCard(now));
}

export function reviewRow(row: FsrsRow, grade: Grade, now: Date = new Date()): FsrsRow {
  const map: Record<Grade, Rating> = {
    again: Rating.Again,
    hard: Rating.Hard,
    good: Rating.Good,
    easy: Rating.Easy,
  };
  const card = rowToCard(row);
  const result = FSRS.next(card, now, map[grade] as FsrsGrade);
  return cardToRow(result.card);
}

export function dueLabel(due: number): string {
  const ms = due - Date.now();
  if (ms <= 0) return "due now";
  const m = Math.round(ms / 60000);
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d`;
  const mo = Math.round(d / 30);
  return `${mo}mo`;
}

export function stateLabel(state: number): string {
  return ["new", "learning", "review", "relearning"][state] ?? "?";
}
