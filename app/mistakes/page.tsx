"use client";

import { useEffect, useState, useCallback } from "react";
import { Button, Card, CardTitle, EmptyState, Input, Badge, Spinner } from "@/components/ui";
import { ConceptList } from "@/components/ConceptBadge";
import { dueLabel, stateLabel } from "@/lib/fsrs";
import { formatRelative } from "@/lib/utils";

type MistakeRow = {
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
  fsrs_state: number;
  fsrs_due: number;
  fsrs_reps: number;
  fsrs_lapses: number;
};

export default function MistakesPage() {
  const [items, setItems] = useState<MistakeRow[]>([]);
  const [search, setSearch] = useState("");
  const [dueOnly, setDueOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const url = new URL("/api/mistakes", window.location.origin);
      if (search) url.searchParams.set("q", search);
      if (dueOnly) url.searchParams.set("due", "1");
      url.searchParams.set("limit", "200");
      const r = await fetch(url.toString(), { cache: "no-store" });
      const j = await r.json();
      if (j.ok) setItems(j.items);
    } finally {
      setLoading(false);
    }
  }, [search, dueOnly]);

  useEffect(() => { load(); }, [load]);

  async function remove(id: number) {
    if (!confirm("Delete this mistake permanently?")) return;
    await fetch(`/api/mistakes?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Mistakes</h1>
        <p className="mt-1 text-zinc-400">Every mistake DeutschDebug has caught. They keep coming back until they stop.</p>
      </header>

      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">Search</label>
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="dative, weil, gegeben…" />
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input type="checkbox" checked={dueOnly} onChange={(e) => setDueOnly(e.target.checked)} />
            Due only
          </label>
          <Button onClick={load}>{loading ? <Spinner /> : "Refresh"}</Button>
        </div>
      </Card>

      {items.length === 0 ? (
        <EmptyState title="No mistakes yet" body="Use Check or X-Ray to start logging." />
      ) : (
        <div className="space-y-3">
          {items.map((m) => (
            <Card key={m.id}>
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                <Badge tone={m.severity === "high" ? "danger" : m.severity === "medium" ? "warning" : "default"}>{m.severity}</Badge>
                <Badge tone="default">{m.error_type}</Badge>
                <Badge tone="default">{m.source}</Badge>
                <span>{stateLabel(m.fsrs_state)} · {dueLabel(m.fsrs_due)}</span>
                <span>reps {m.fsrs_reps} · lapses {m.fsrs_lapses}</span>
                <span>· {formatRelative(m.created_at)}</span>
                <span className="ml-auto">
                  <button onClick={() => remove(m.id)} className="text-rose-300 hover:text-rose-200">delete</button>
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500">You wrote</div>
                  <div className="font-serif text-base text-zinc-200">{m.user_input}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500">Correction</div>
                  <div className="font-serif text-base text-emerald-200">{m.correction}</div>
                </div>
              </div>
              <div className="mt-2 text-sm text-zinc-300">{m.explanation}</div>
              {m.context && <div className="mt-1 text-xs italic text-zinc-500">intent: {m.context}</div>}
              {m.concept_codes.length > 0 && <div className="mt-2"><ConceptList codes={m.concept_codes} /></div>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
