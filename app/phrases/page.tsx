"use client";

import { useEffect, useState, useCallback } from "react";
import { Button, Card, CardTitle, EmptyState, Input, Spinner, Badge } from "@/components/ui";
import { DEFAULT_TOPICS } from "@/lib/prompts";

type Phrase = {
  id: number;
  german: string;
  english: string;
  topic: string;
  register: string;
  cefr: string | null;
  notes: string | null;
};

type Topic = { topic: string; count: number };

const CEFRS = ["", "A1", "A2", "B1", "B2", "C1"];

export default function PhrasesPage() {
  const [items, setItems] = useState<Phrase[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [topic, setTopic] = useState("");
  const [cefr, setCefr] = useState("");
  const [newTopic, setNewTopic] = useState("");
  const [count, setCount] = useState(15);
  const [register, setRegister] = useState("casual");
  const [genTarget, setGenTarget] = useState("A1-B1");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [reveal, setReveal] = useState<Set<number>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const url = new URL("/api/phrases", window.location.origin);
      if (topic) url.searchParams.set("topic", topic);
      if (cefr) url.searchParams.set("cefr", cefr);
      url.searchParams.set("limit", "500");
      const r = await fetch(url.toString(), { cache: "no-store" });
      const j = await r.json();
      if (j.ok) {
        setItems(j.items);
        setTopics(j.topics);
      }
    } finally {
      setLoading(false);
    }
  }, [topic, cefr]);

  useEffect(() => { load(); }, [load]);

  async function generate(t: string) {
    if (!t.trim()) return;
    setGenerating(true);
    setErr(null);
    try {
      const r = await fetch("/api/phrases/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic: t, count, register, cefr: genTarget }),
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error ?? "Generation failed");
      setNewTopic("");
      setTopic(t);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setGenerating(false);
    }
  }

  const toggleReveal = (id: number) => setReveal((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Phrases</h1>
        <p className="mt-1 text-zinc-400">Real-life German phrases by topic. Generated on demand. Nothing here that a native wouldn't actually say.</p>
      </header>

      <Card>
        <CardTitle>Generate a pack</CardTitle>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto_auto]">
          <Input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="ordering at a Berlin café" />
          <Input type="number" value={count} onChange={(e) => setCount(Number(e.target.value))} min={5} max={40} className="w-20" />
          <select value={register} onChange={(e) => setRegister(e.target.value)} className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm">
            <option value="casual">casual</option>
            <option value="neutral">neutral</option>
            <option value="formal">formal</option>
          </select>
          <Input value={genTarget} onChange={(e) => setGenTarget(e.target.value)} className="w-24" placeholder="A1-B1" />
          <Button variant="primary" onClick={() => generate(newTopic)} disabled={generating || !newTopic.trim()}>
            {generating ? <><Spinner /> Working…</> : "Generate"}
          </Button>
        </div>
        {err && <div className="mt-3 rounded-md border border-rose-500/40 bg-rose-500/5 p-2 text-sm text-rose-200">{err}</div>}
        <div className="mt-3">
          <div className="mb-1 text-xs uppercase tracking-wider text-zinc-500">Suggestions</div>
          <div className="flex flex-wrap gap-1">
            {DEFAULT_TOPICS.map((t) => (
              <button
                key={t}
                onClick={() => { setNewTopic(t); }}
                className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <CardTitle>Browse</CardTitle>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">Topic</label>
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm">
              <option value="">All topics ({topics.reduce((a, t) => a + t.count, 0)})</option>
              {topics.map((t) => <option key={t.topic} value={t.topic}>{t.topic} ({t.count})</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">CEFR</label>
            <select value={cefr} onChange={(e) => setCefr(e.target.value)} className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm">
              {CEFRS.map((c) => <option key={c} value={c}>{c || "any"}</option>)}
            </select>
          </div>
          <Button onClick={load}>{loading ? <Spinner /> : "Refresh"}</Button>
        </div>
      </Card>

      {items.length === 0 ? (
        <EmptyState title="No phrases yet" body="Generate a topic pack above. Tech, food, plans, problems — your everyday life." />
      ) : (
        <Card>
          <ul className="divide-y divide-zinc-800/60">
            {items.map((p) => (
              <li key={p.id} className="py-2">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-serif text-base text-zinc-100">{p.german}</span>
                  <Badge tone="default">{p.register}</Badge>
                  {p.cefr && <Badge tone="info">{p.cefr}</Badge>}
                  <span className="ml-auto text-[11px] text-zinc-500">{p.topic}</span>
                </div>
                <button onClick={() => toggleReveal(p.id)} className="mt-1 text-xs text-zinc-500 hover:text-zinc-300">
                  {reveal.has(p.id) ? "Hide English" : "Show English"}
                </button>
                {reveal.has(p.id) && (
                  <div className="mt-1 text-sm text-zinc-300">{p.english}</div>
                )}
                {reveal.has(p.id) && p.notes && (
                  <div className="mt-1 text-xs italic text-zinc-500">{p.notes}</div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
