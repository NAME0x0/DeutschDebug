import { CONCEPT_BY_CODE, categoryColor } from "@/lib/concepts";
import { classNames } from "@/lib/utils";

export function ConceptBadge({ code, compact = false }: { code: string; compact?: boolean }) {
  const c = CONCEPT_BY_CODE.get(code);
  const label = c?.label ?? code;
  const color = c ? categoryColor(c.category) : "bg-zinc-500/15 text-zinc-300 border-zinc-500/40";
  return (
    <span
      title={c?.description ?? code}
      className={classNames(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium",
        color
      )}
    >
      {compact ? code : label}
    </span>
  );
}

export function ConceptList({ codes }: { codes: string[] }) {
  if (!codes?.length) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {codes.map((c) => (
        <ConceptBadge key={c} code={c} />
      ))}
    </div>
  );
}
