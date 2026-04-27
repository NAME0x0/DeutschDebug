import { classNames } from "@/lib/utils";

const labels: Record<string, string> = {
  nom: "NOM",
  acc: "ACC",
  dat: "DAT",
  gen: "GEN",
};

export function CaseChip({ value }: { value: string | null | undefined }) {
  if (!value) return null;
  const cls = `case-${value}`;
  return (
    <span className={classNames("rounded border px-1 py-0.5 font-mono text-[10px] font-bold uppercase", cls)}>
      {labels[value] ?? value}
    </span>
  );
}

export function GenderChip({ value }: { value: string | null | undefined }) {
  if (!value) return null;
  const map: Record<string, string> = {
    m: "der",
    f: "die",
    n: "das",
    pl: "die (pl)",
  };
  const tone: Record<string, string> = {
    m: "bg-blue-500/15 text-blue-300 border-blue-500/40",
    f: "bg-pink-500/15 text-pink-300 border-pink-500/40",
    n: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
    pl: "bg-zinc-700/40 text-zinc-200 border-zinc-600",
  };
  return (
    <span className={classNames("rounded border px-1 py-0.5 font-mono text-[10px] font-bold", tone[value])}>
      {map[value] ?? value}
    </span>
  );
}
