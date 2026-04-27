"use client";

import { useEffect, useState, useCallback } from "react";
import { Button, Card, CardTitle, EmptyState, Spinner, Badge } from "@/components/ui";
import { ConceptList } from "@/components/ConceptBadge";
import { dueLabel, stateLabel, type Grade } from "@/lib/fsrs";
import Link from "next/link";

type QueueItem =
  | ({ kind: "mistake"; id: number; user_input: string; correction: string; explanation: string; error_type: string; concept_codes: string[]; fsrs_state: number; fsrs_due: number; fsrs_reps: number; fsrs_lapses: number } & Record<string, unknown>)
  | ({ kind: "drill"; id: number; type: string; prompt: string; answer: string; alternatives: string; rationale: string | null; concept_code: string | null; fsrs_state: number; fsrs_due: number; fsrs_reps: number; fsrs_lapses: number } & Record<string, unknown>);

export default function ReviewPage() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [generating, setGenerating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const r = await fetch("/api/review/queue?limit=50", { cache: "no-store" });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error ?? "Failed");
      setItems(j.items);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
      setRevealed(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function rate(item: QueueItem, grade: Grade) {
    const url = item.kind === "mistake" ? `/api/mistakes/${item.id}/review` : `/api/drills/${item.id}/review`;
    setLoading(true);
    try {
      await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ grade }),
      });
      // Drop the rated card from the queue.
      setItems((arr) => arr.filter((x) => !(x.kind === item.kind && x.id === item.id)));
      setRevealed(false);
    } finally {
      setLoading(false);
    }
  }

  async function generateMore() {
    setGenerating(true);
    setErr(null);
    try {
      const r = await fetch("/api/drills", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error ?? "Failed");
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setGenerating(false);
    }
  }

  const current = items[0];

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Review</h1>
          <p className="mt-1 text-zinc-400">{items.length} card{items.length === 1 ? "" : "s"} due. Mistakes return until they stop coming back.</p>
        </div>
        <Button onClick={generateMore} disabled={generating}>
          {generating ? <><Spinner /> Generating…</> : "Generate drills from weakest concept"}
        </Button>
      </header>

      {err && <Card className="border-rose-500/40 bg-rose-500/5 text-rose-200">{err}</Card>}

      {!current && !loading && (
        <EmptyState
          title="Queue empty"
          body={<>Use <Link className="underline" href="/check">Check</Link> to log mistakes, or <Link className="underline" href="/xray">X-Ray</Link> to encounter new structure.</>}
        />
      )}

      {current && (
        <Card className="border-amber-400/20">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge tone={current.kind === "mistake" ? "danger" : "info"}>{current.kind}</Badge>
              <span className="text-xs text-zinc-500">{stateLabel(current.fsrs_state)} · was due {dueLabel(current.fsrs_due)}</span>
              <span className="text-xs text-zinc-500">reps {current.fsrs_reps} · lapses {current.fsrs_lapses}</span>
            </div>
            <span className="text-xs text-zinc-500">{items.length} left</span>
          </div>

          {current.kind === "mistake" ? (
            <MistakeReviewBody item={current} revealed={revealed} />
          ) : (
            <DrillReviewBody item={current} revealed={revealed} />
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {!revealed ? (
              <Button variant="primary" onClick={() => setRevealed(true)}>Reveal</Button>
            ) : (
              <>
                <Button variant="danger" onClick={() => rate(current, "again")}>Again</Button>
                <Button variant="secondary" onClick={() => rate(current, "hard")}>Hard</Button>
                <Button variant="success" onClick={() => rate(current, "good")}>Good</Button>
                <Button variant="primary" onClick={() => rate(current, "easy")}>Easy</Button>
              </>
            )}
          </div>
        </Card>
      )}

      {items.length > 1 && (
        <Card>
          <CardTitle>Up next</CardTitle>
          <ul className="space-y-1 text-sm">
            {items.slice(1, 8).map((it) => (
              <li key={`${it.kind}-${it.id}`} className="flex items-center gap-2 text-zinc-400">
                <Badge tone={it.kind === "mistake" ? "danger" : "info"}>{it.kind}</Badge>
                <span className="truncate">
                  {it.kind === "mistake" ? (it as { user_input: string }).user_input : (it as { prompt: string }).prompt}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function MistakeReviewBody({ item, revealed }: { item: Extract<QueueItem, { kind: "mistake" }>; revealed: boolean }) {
  return (
    <div className="space-y-3">
      <div>
        <div className="text-xs uppercase tracking-wider text-zinc-500">You wrote</div>
        <div className="font-serif text-xl text-zinc-200">{item.user_input}</div>
      </div>
      <div className="text-xs text-zinc-500">What was wrong? Recall before revealing.</div>
      {revealed && (
        <>
          <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3">
            <div className="text-xs uppercase tracking-wider text-emerald-300">Correction</div>
            <div className="mt-1 font-serif text-xl text-emerald-100">{item.correction}</div>
          </div>
          <div className="rounded-md border border-zinc-800 bg-zinc-950 p-3">
            <div className="text-xs uppercase tracking-wider text-zinc-500">{item.error_type}</div>
            <div className="mt-1 text-sm text-zinc-300">{item.explanation}</div>
          </div>
          {item.concept_codes.length > 0 && <ConceptList codes={item.concept_codes} />}
        </>
      )}
    </div>
  );
}

function DrillReviewBody({ item, revealed }: { item: Extract<QueueItem, { kind: "drill" }>; revealed: boolean }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-zinc-500">
        <Badge tone="default">{item.type}</Badge>
        {item.concept_code && <ConceptList codes={[item.concept_code]} />}
      </div>
      <div className="font-serif text-xl text-zinc-100">{item.prompt}</div>
      {revealed && (
        <>
          <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3">
            <div className="text-xs uppercase tracking-wider text-emerald-300">Answer</div>
            <div className="mt-1 font-serif text-xl text-emerald-100">{item.answer}</div>
          </div>
          {item.rationale && <div className="text-sm text-zinc-400">{item.rationale}</div>}
        </>
      )}
    </div>
  );
}
