"use client";

import { useState } from "react";
import { Button, Card, Textarea, Spinner, Input, Badge } from "@/components/ui";
import { XRayView } from "@/components/XRayView";
import type { TComposeResponse } from "@/lib/schemas";

const STARTERS = [
  "I want to say I'm really tired today.",
  "How do I politely ask someone to repeat themselves?",
  "I'd like to order a coffee with oat milk.",
  "I'm interested in machine learning.",
  "I gave my brother the book because he helped me.",
];

const CEFRS = ["A1", "A2", "B1", "B2", "C1"];

export default function ComposePage() {
  const [english, setEnglish] = useState("");
  const [cefr, setCefr] = useState("A2");
  const [tone, setTone] = useState("");
  const [data, setData] = useState<TComposeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function compose(text?: string) {
    const input = (text ?? english).trim();
    if (!input) return;
    setEnglish(input);
    setErr(null);
    setLoading(true);
    setData(null);
    try {
      const r = await fetch("/api/compose", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ english: input, cefr, tone: tone || undefined }),
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error ?? "Compose failed");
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
        <h1 className="text-2xl font-semibold tracking-tight">Compose</h1>
        <p className="mt-1 text-zinc-400">Type what you want to say. See how a native German speaker would actually say it, with the full structural x-ray.</p>
      </header>

      <Card>
        <Textarea
          rows={3}
          value={english}
          onChange={(e) => setEnglish(e.target.value)}
          placeholder="I want to say…"
        />
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">CEFR target</label>
            <select
              value={cefr}
              onChange={(e) => setCefr(e.target.value)}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
            >
              {CEFRS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">Tone (optional)</label>
            <Input value={tone} onChange={(e) => setTone(e.target.value)} placeholder="casual / formal / sarcastic / professional…" />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {STARTERS.map((s) => (
              <button
                key={s}
                onClick={() => compose(s)}
                className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              >
                {s.length > 50 ? s.slice(0, 50) + "…" : s}
              </button>
            ))}
          </div>
          <Button variant="primary" onClick={() => compose()} disabled={loading || !english.trim()}>
            {loading ? <><Spinner /> Composing…</> : "Compose"}
          </Button>
        </div>
      </Card>

      {err && <Card className="border-rose-500/40 bg-rose-500/5 text-rose-200">{err}</Card>}

      {data && (
        <>
          <Card className="border-emerald-500/30 bg-emerald-500/5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-emerald-300">
              <Badge tone="success">native</Badge>
              <span>What you'd actually say</span>
            </div>
            <div className="mt-2 font-serif text-2xl text-zinc-50">{data.german_natural}</div>
          </Card>
          <XRayView data={data} />
        </>
      )}
    </div>
  );
}
