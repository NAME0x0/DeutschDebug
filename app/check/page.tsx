"use client";

import { useState } from "react";
import { Button, Card, CardTitle, Textarea, Input, Spinner, Badge } from "@/components/ui";
import { ConceptList } from "@/components/ConceptBadge";
import type { TCheckResponse } from "@/lib/schemas";

export default function CheckPage() {
  const [attempt, setAttempt] = useState("");
  const [intent, setIntent] = useState("");
  const [data, setData] = useState<TCheckResponse | null>(null);
  const [logged, setLogged] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function check() {
    const a = attempt.trim();
    if (!a) return;
    setErr(null);
    setLoading(true);
    setData(null);
    setLogged([]);
    try {
      const r = await fetch("/api/check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ attempt: a, intent: intent.trim() || undefined, auto_log: true }),
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error ?? "Check failed");
      setData(j.data);
      setLogged(j.logged_ids ?? []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Check</h1>
        <p className="mt-1 text-zinc-400">Try writing German. Every error gets caught, tagged, and logged for spaced review.</p>
      </header>

      <Card>
        <label className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">Your German attempt</label>
        <Textarea rows={3} value={attempt} onChange={(e) => setAttempt(e.target.value)} placeholder="Ich gebe mein Bruder das Buch." />
        <label className="mt-3 mb-1 block text-xs uppercase tracking-wider text-zinc-500">What did you mean? (optional)</label>
        <Input value={intent} onChange={(e) => setIntent(e.target.value)} placeholder="I gave my brother the book." />
        <div className="mt-3 flex justify-end">
          <Button variant="primary" onClick={check} disabled={loading || !attempt.trim()}>
            {loading ? <><Spinner /> Checking…</> : "Check"}
          </Button>
        </div>
      </Card>

      {err && <Card className="border-rose-500/40 bg-rose-500/5 text-rose-200">{err}</Card>}

      {data && (
        <>
          <Card className={data.is_correct ? "border-emerald-500/40 bg-emerald-500/5" : "border-rose-500/40 bg-rose-500/5"}>
            <div className="flex flex-wrap items-center gap-2">
              {data.is_correct ? (
                <Badge tone="success">correct</Badge>
              ) : (
                <Badge tone="danger">{data.errors.length} error{data.errors.length === 1 ? "" : "s"}</Badge>
              )}
              {logged.length > 0 && (
                <Badge tone="warning">{logged.length} logged for review</Badge>
              )}
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div>
                <div className="text-xs uppercase tracking-wider text-zinc-500">You wrote</div>
                <div className="font-serif text-lg text-zinc-200 line-through decoration-rose-400/60 decoration-2">{data.user_input}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-zinc-500">Corrected</div>
                <div className="font-serif text-lg text-emerald-200">{data.corrected}</div>
              </div>
            </div>
            {data.improved_alternative && (
              <div className="mt-3 rounded-md border border-amber-400/20 bg-amber-400/5 p-3 text-sm text-amber-100">
                <span className="text-xs uppercase tracking-wider text-amber-300">More natural </span>
                <span className="ml-2 font-serif">{data.improved_alternative}</span>
              </div>
            )}
            {data.notes && <div className="mt-3 text-sm text-zinc-300 whitespace-pre-wrap">{data.notes}</div>}
          </Card>

          {data.errors.length > 0 && (
            <Card>
              <CardTitle>Errors</CardTitle>
              <div className="space-y-3">
                {data.errors.map((e, i) => (
                  <div key={i} className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <Badge tone={e.severity === "high" ? "danger" : e.severity === "medium" ? "warning" : "default"}>
                        {e.severity}
                      </Badge>
                      <span className="font-mono text-xs text-zinc-400">{e.error_type}</span>
                      <span className="font-mono text-sm text-amber-300">"{e.span}"</span>
                    </div>
                    <div className="text-sm text-zinc-300">{e.explanation}</div>
                    <div className="mt-1 text-sm">
                      <span className="text-xs uppercase tracking-wider text-zinc-500">fix </span>
                      <span className="ml-1 font-mono text-emerald-300">{e.fix}</span>
                    </div>
                    {e.concept_codes.length > 0 && (
                      <div className="mt-2"><ConceptList codes={e.concept_codes} /></div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
