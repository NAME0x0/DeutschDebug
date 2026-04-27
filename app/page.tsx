import Link from "next/link";
import { dashboardStats } from "@/lib/store";
import { StatCard } from "@/components/StatsCards";
import { Card, CardTitle, EmptyState } from "@/components/ui";
import { ConceptBadge } from "@/components/ConceptBadge";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const { mistakes, drills, vocab, weak } = dashboardStats();

  const dueTotal = mistakes.due + drills.due;
  const apiKeySet = !!process.env.GEMINI_API_KEY;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">German, debugged.</h1>
        <p className="mt-1 max-w-2xl text-zinc-400">
          Paste a German sentence and see its skeleton. Type English and learn how German actually thinks. Every mistake gets logged, drilled, and tested again until it stops happening.
        </p>
      </header>

      {!apiKeySet && (
        <Card className="border-amber-400/40 bg-amber-400/10">
          <div className="text-sm text-amber-100">
            <div className="font-semibold">Gemini API key not set.</div>
            <div className="mt-1 text-amber-200/80">
              Get a free key at <a className="underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">aistudio.google.com/apikey</a>, then add it to <code className="rounded bg-amber-400/20 px-1 py-0.5 font-mono text-xs">.env.local</code> as <code className="rounded bg-amber-400/20 px-1 py-0.5 font-mono text-xs">GEMINI_API_KEY=...</code> and restart <code className="rounded bg-amber-400/20 px-1 py-0.5 font-mono text-xs">npm run dev</code>.
            </div>
          </div>
        </Card>
      )}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Due now" value={dueTotal} hint={`${mistakes.due} mistakes · ${drills.due} drills`} href="/review" />
        <StatCard label="Mistakes logged" value={mistakes.total} hint={`${mistakes.new} new · ${mistakes.review} review`} href="/mistakes" />
        <StatCard label="Drills" value={drills.total} hint={`${drills.due} due`} href="/review" />
        <StatCard label="Vocabulary" value={vocab.total} hint={`${vocab.nouns} nouns · ${vocab.verbs} verbs`} href="/vocabulary" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle>Quick actions</CardTitle>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <ActionTile href="/xray" title="X-Ray" subtitle="Decode any German sentence" />
            <ActionTile href="/compose" title="Compose" subtitle="Say it in English, learn the German" />
            <ActionTile href="/check" title="Check" subtitle="Get every mistake caught" />
            <ActionTile href="/review" title="Review" subtitle={`${dueTotal} due now`} />
          </div>
        </Card>

        <Card>
          <CardTitle hint={<Link href="/mistakes" className="text-amber-400 hover:underline">all</Link>}>Weak concepts</CardTitle>
          {weak.length === 0 ? (
            <EmptyState title="Nothing weak yet" body={<>Use <Link className="underline" href="/check">Check</Link> or <Link className="underline" href="/xray">X-Ray</Link> to start logging mistakes.</>} />
          ) : (
            <ul className="space-y-2">
              {weak.map((w) => (
                <li key={w.code} className="flex items-center justify-between gap-2 text-sm">
                  <ConceptBadge code={w.code} />
                  <span className="font-mono text-xs text-zinc-500">
                    {w.failures}/{w.failures + w.successes}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      <Card>
        <CardTitle>Tonight's plan</CardTitle>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-300">
          <li>Open <Link href="/compose" className="text-amber-400 hover:underline">Compose</Link>. Pick three things you actually want to say today. See how German says them.</li>
          <li>Open <Link href="/check" className="text-amber-400 hover:underline">Check</Link>. Try your own German sentences. Let DeutschDebug catch every error.</li>
          <li>Open <Link href="/review" className="text-amber-400 hover:underline">Review</Link>. Run the due cards. Mistakes you missed yesterday come back today.</li>
          <li>Open <Link href="/phrases" className="text-amber-400 hover:underline">Phrases</Link>. Generate a topic pack you care about and read all of them out loud.</li>
        </ol>
      </Card>
    </div>
  );
}

function ActionTile({ href, title, subtitle }: { href: string; title: string; subtitle: string }) {
  return (
    <Link
      href={href}
      className="block rounded-lg border border-zinc-800 bg-zinc-950 p-3 transition hover:border-amber-400/40 hover:bg-zinc-900"
    >
      <div className="font-semibold">{title}</div>
      <div className="mt-1 text-xs text-zinc-500">{subtitle}</div>
    </Link>
  );
}
