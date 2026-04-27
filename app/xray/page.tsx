"use client";

import { useState } from "react";
import { Button, Card, CardTitle, Textarea, Spinner } from "@/components/ui";
import { XRayView } from "@/components/XRayView";
import type { TXRayResponse } from "@/lib/schemas";

const EXAMPLES = [
  "Ich habe meinem Bruder das Buch gegeben, weil er mir geholfen hat.",
  "Wenn ich morgen Zeit habe, gehe ich ins Kino.",
  "Das ist der Mann, dessen Auto vor dem Haus steht.",
  "Ich freue mich darauf, dich am Wochenende zu sehen.",
];

export default function XRayPage() {
  const [german, setGerman] = useState("");
  const [data, setData] = useState<TXRayResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function analyze(text?: string) {
    const input = (text ?? german).trim();
    if (!input) return;
    setGerman(input);
    setErr(null);
    setLoading(true);
    setData(null);
    try {
      const r = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ german: input }),
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error ?? "Analysis failed");
      setData(j.data);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">German X-Ray</h1>
        <p className="mt-1 text-zinc-400">Paste any German sentence. See its case map, verb frame, compounds, and the thought-shape contrast with English.</p>
      </header>

      <Card>
        <Textarea
          rows={3}
          value={german}
          onChange={(e) => setGerman(e.target.value)}
          placeholder="Ich habe meinem Bruder das Buch gegeben, weil er mir geholfen hat."
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => analyze(ex)}
                className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              >
                {ex.length > 40 ? ex.slice(0, 40) + "…" : ex}
              </button>
            ))}
          </div>
          <Button variant="primary" onClick={() => analyze()} disabled={loading || !german.trim()}>
            {loading ? <><Spinner /> Analyzing…</> : "X-Ray"}
          </Button>
        </div>
      </Card>

      {err && (
        <Card className="border-rose-500/40 bg-rose-500/5 text-rose-200">{err}</Card>
      )}

      {data && <XRayView data={data} />}
    </div>
  );
}
