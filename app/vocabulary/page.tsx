"use client";

import { useEffect, useState, useCallback } from "react";
import { Button, Card, EmptyState, Input, Spinner, Badge } from "@/components/ui";
import { GenderChip } from "@/components/CaseChip";
import { formatRelative } from "@/lib/utils";

type VocabRow = {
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
};

const POS_FILTERS = ["", "noun", "verb", "adj", "adv", "prep", "conj", "pron"];

export default function VocabularyPage() {
  const [items, setItems] = useState<VocabRow[]>([]);
  const [pos, setPos] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const url = new URL("/api/vocab", window.location.origin);
      if (pos) url.searchParams.set("pos", pos);
      if (search) url.searchParams.set("q", search);
      url.searchParams.set("limit", "500");
      const r = await fetch(url.toString(), { cache: "no-store" });
      const j = await r.json();
      if (j.ok) setItems(j.items);
    } finally {
      setLoading(false);
    }
  }, [pos, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Vocabulary</h1>
        <p className="mt-1 text-zinc-400">Every word DeutschDebug has met for you. Encounter count builds your real exposure record.</p>
      </header>

      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">Search</label>
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Bruder, geben, …" />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">POS</label>
            <select
              value={pos}
              onChange={(e) => setPos(e.target.value)}
              className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
            >
              {POS_FILTERS.map((p) => <option key={p} value={p}>{p || "all"}</option>)}
            </select>
          </div>
          <Button onClick={load}>{loading ? <Spinner /> : "Refresh"}</Button>
        </div>
      </Card>

      {items.length === 0 ? (
        <EmptyState title="No vocabulary yet" body="Use X-Ray or Compose to start collecting words." />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-2 py-2">Lemma</th>
                  <th className="px-2 py-2">POS</th>
                  <th className="px-2 py-2">Gender</th>
                  <th className="px-2 py-2">Plural</th>
                  <th className="px-2 py-2">Meaning</th>
                  <th className="px-2 py-2">Encounters</th>
                  <th className="px-2 py-2">Last seen</th>
                </tr>
              </thead>
              <tbody>
                {items.map((v) => (
                  <tr key={v.id} className="border-t border-zinc-800/60 align-top">
                    <td className="px-2 py-1.5 font-medium text-zinc-100">{v.lemma}</td>
                    <td className="px-2 py-1.5 text-zinc-400">{v.pos}</td>
                    <td className="px-2 py-1.5"><GenderChip value={v.gender} /></td>
                    <td className="px-2 py-1.5 text-zinc-400">{v.plural ?? ""}</td>
                    <td className="px-2 py-1.5 text-zinc-300">
                      {v.meaning_en}
                      {v.valency && <div className="text-xs text-zinc-500 mt-0.5 font-mono">{v.valency}</div>}
                    </td>
                    <td className="px-2 py-1.5 tabular-nums text-zinc-300">{v.encounters}</td>
                    <td className="px-2 py-1.5 text-xs text-zinc-500">{formatRelative(v.last_seen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
