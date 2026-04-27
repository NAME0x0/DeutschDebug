"use client";

import type { TXRayResponse, TComposeResponse, TClause, TClauseElement, TVocabItem, TCompound } from "@/lib/schemas";
import { CaseChip, GenderChip } from "./CaseChip";
import { ConceptBadge, ConceptList } from "./ConceptBadge";
import { Card, CardTitle, Badge, Button } from "./ui";
import { useState } from "react";

type AnyAnalysis = TXRayResponse | TComposeResponse;

function isCompose(a: AnyAnalysis): a is TComposeResponse {
  return "german_natural" in a;
}

export function XRayView({ data }: { data: AnyAnalysis }) {
  const german = isCompose(data) ? data.german_natural : data.input;
  const literal = isCompose(data) ? data.german_literal : data.literal_translation;
  const natural = isCompose(data) ? data.english_input : data.natural_translation;
  const cefr = isCompose(data) ? data.cefr_target : data.difficulty_cefr;

  return (
    <div className="space-y-4">
      <Card className="border-amber-400/20 bg-gradient-to-br from-zinc-900/80 to-zinc-950">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1 space-y-2">
            <div className="text-xs uppercase tracking-wider text-zinc-500">German</div>
            <div className="font-serif text-2xl text-zinc-50 leading-snug">{german}</div>
            <div className="text-xs uppercase tracking-wider text-zinc-500">{isCompose(data) ? "English intent" : "Natural translation"}</div>
            <div className="text-base text-zinc-300">{natural}</div>
            <div className="text-xs uppercase tracking-wider text-zinc-500">Literal</div>
            <div className="text-sm italic text-zinc-400">{literal}</div>
            {isCompose(data) && data.alternates.length > 0 && (
              <div className="pt-2">
                <div className="text-xs uppercase tracking-wider text-zinc-500">Alternates</div>
                <ul className="mt-1 list-disc pl-5 text-sm text-zinc-300">
                  {data.alternates.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
              </div>
            )}
          </div>
          {cefr && (
            <Badge tone="info">CEFR {cefr}</Badge>
          )}
        </div>
      </Card>

      <Card>
        <CardTitle>Thought Shape</CardTitle>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
            <div className="mb-1 text-[11px] uppercase tracking-wider text-zinc-500">English thinks</div>
            <div className="text-sm">{data.thought_shape.english}</div>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
            <div className="mb-1 text-[11px] uppercase tracking-wider text-zinc-500">German thinks</div>
            <div className="text-sm">{data.thought_shape.german}</div>
          </div>
        </div>
        <div className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-sm text-amber-100">
          {data.thought_shape.difference}
        </div>
      </Card>

      {data.clauses.length > 0 && (
        <Card>
          <CardTitle hint={<span>{data.clauses.length} clause{data.clauses.length === 1 ? "" : "s"}</span>}>
            Clause Structure
          </CardTitle>
          <div className="space-y-3">
            {data.clauses.map((c, i) => (
              <ClauseCard key={i} clause={c} />
            ))}
          </div>
        </Card>
      )}

      {data.compounds.length > 0 && (
        <Card>
          <CardTitle>Compound Decomposition</CardTitle>
          <div className="space-y-3">
            {data.compounds.map((c, i) => (
              <CompoundView key={i} compound={c} />
            ))}
          </div>
        </Card>
      )}

      {data.vocabulary.length > 0 && (
        <Card>
          <CardTitle hint={<span>{data.vocabulary.length} item{data.vocabulary.length === 1 ? "" : "s"}</span>}>
            Vocabulary
          </CardTitle>
          <VocabTable items={data.vocabulary} />
        </Card>
      )}

      {data.concept_codes.length > 0 && (
        <Card>
          <CardTitle>Concepts in this sentence</CardTitle>
          <ConceptList codes={data.concept_codes} />
        </Card>
      )}

      {isCompose(data) && data.potential_pitfalls.length > 0 && (
        <Card>
          <CardTitle>Potential Pitfalls</CardTitle>
          <ul className="space-y-2 text-sm">
            {data.potential_pitfalls.map((p, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-rose-400" />
                <div className="flex-1">
                  <div>{p.description}</div>
                  {p.concept_code && <div className="mt-1"><ConceptBadge code={p.concept_code} /></div>}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {data.drill_seeds.length > 0 && (
        <Card>
          <CardTitle hint="Practice these to reinforce">Drill Seeds</CardTitle>
          <DrillSeeds drills={data.drill_seeds} />
        </Card>
      )}

      {data.notes && (
        <Card>
          <CardTitle>Notes</CardTitle>
          <p className="text-sm text-zinc-300 whitespace-pre-wrap">{data.notes}</p>
        </Card>
      )}
    </div>
  );
}

function ClauseCard({ clause }: { clause: TClause }) {
  const typeLabel: Record<string, string> = {
    main: "Main",
    subordinate: "Subordinate",
    relative: "Relative",
    infinitive: "Infinitive",
    coordinated: "Coordinated",
  };
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge tone={clause.type === "main" ? "info" : clause.type === "subordinate" ? "warning" : "default"}>
            {typeLabel[clause.type] ?? clause.type}
          </Badge>
          <span className="font-serif text-base text-zinc-100">{clause.text}</span>
        </div>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
        <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono">verb:</span>
        <span className="font-mono text-amber-300">{clause.verb_frame.conjugated}</span>
        {clause.verb_frame.position != null && (
          <span className="text-[11px] text-zinc-500">@ pos {clause.verb_frame.position}</span>
        )}
        {clause.verb_frame.final && (
          <>
            <span className="text-zinc-600">→</span>
            <span className="font-mono text-amber-300">{clause.verb_frame.final}</span>
            <span className="text-[11px] text-zinc-500">(bracket)</span>
          </>
        )}
        {clause.verb_frame.notes && (
          <span className="text-[11px] text-zinc-500">— {clause.verb_frame.notes}</span>
        )}
      </div>
      <div className="space-y-1">
        {clause.elements.map((el, i) => (
          <ElementRow key={i} el={el} />
        ))}
      </div>
    </div>
  );
}

function ElementRow({ el }: { el: TClauseElement }) {
  return (
    <div className="grid grid-cols-12 items-center gap-2 rounded border border-zinc-800/60 bg-zinc-900/40 px-2 py-1 text-sm">
      <div className="col-span-12 sm:col-span-4 font-medium text-zinc-100">{el.text}</div>
      <div className="col-span-12 sm:col-span-3 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
        <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono uppercase tracking-wider text-[10px]">{el.role}</span>
        <CaseChip value={el.case} />
        <GenderChip value={el.gender} />
      </div>
      <div className="col-span-12 sm:col-span-5 text-xs text-zinc-400">{el.case_reason}</div>
    </div>
  );
}

function CompoundView({ compound }: { compound: TCompound }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
      <div className="mb-2 flex flex-wrap items-baseline gap-3">
        <span className="font-serif text-lg text-zinc-100">{compound.surface}</span>
        <span className="text-xs text-zinc-500">→</span>
        <span className="text-sm text-zinc-300">{compound.meaning}</span>
      </div>
      <div className="flex flex-wrap items-center gap-1 font-mono text-sm">
        {compound.parts.map((p, i) => (
          <span key={i} className="flex items-center gap-1">
            <span className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5">
              <span className="text-amber-300">{p.text}</span>
              <span className="ml-1 text-[11px] text-zinc-500">({p.meaning})</span>
            </span>
            {i < compound.parts.length - 1 && <span className="text-zinc-600">+</span>}
          </span>
        ))}
      </div>
      <div className="mt-1 text-xs text-zinc-500">Head: <span className="font-mono text-zinc-300">{compound.head}</span></div>
    </div>
  );
}

function VocabTable({ items }: { items: TVocabItem[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-zinc-500">
            <th className="px-2 py-1">Lemma</th>
            <th className="px-2 py-1">POS</th>
            <th className="px-2 py-1">Gender</th>
            <th className="px-2 py-1">Plural</th>
            <th className="px-2 py-1">Meaning</th>
            <th className="px-2 py-1">Hint</th>
          </tr>
        </thead>
        <tbody>
          {items.map((v, i) => (
            <tr key={i} className="border-t border-zinc-800/60 align-top">
              <td className="px-2 py-1.5 font-medium text-zinc-100">{v.lemma}</td>
              <td className="px-2 py-1.5 text-zinc-400">{v.pos}</td>
              <td className="px-2 py-1.5"><GenderChip value={v.gender} /></td>
              <td className="px-2 py-1.5 text-zinc-400">{v.plural ?? ""}</td>
              <td className="px-2 py-1.5 text-zinc-300">
                {v.meaning_en}
                {v.valency && <div className="text-xs text-zinc-500 mt-0.5 font-mono">{v.valency}</div>}
              </td>
              <td className="px-2 py-1.5 text-xs text-zinc-500">{v.cognate_hint ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DrillSeeds({ drills }: { drills: TXRayResponse["drill_seeds"] }) {
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const toggle = (i: number) => {
    setRevealed((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i); else n.add(i);
      return n;
    });
  };
  return (
    <div className="space-y-2">
      {drills.map((d, i) => (
        <div key={i} className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="default">{d.type}</Badge>
            {d.concept_code && <ConceptBadge code={d.concept_code} />}
          </div>
          <div className="text-sm">{d.prompt}</div>
          <div className="mt-2 flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => toggle(i)}>
              {revealed.has(i) ? "Hide answer" : "Show answer"}
            </Button>
            {revealed.has(i) && (
              <span className="font-mono text-sm text-emerald-300">{d.answer}</span>
            )}
          </div>
          {revealed.has(i) && d.rationale && (
            <div className="mt-1 text-xs text-zinc-500">{d.rationale}</div>
          )}
        </div>
      ))}
    </div>
  );
}
