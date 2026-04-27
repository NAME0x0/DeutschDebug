"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { classNames } from "@/lib/utils";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/xray", label: "X-Ray" },
  { href: "/compose", label: "Compose" },
  { href: "/check", label: "Check" },
  { href: "/review", label: "Review" },
  { href: "/mistakes", label: "Mistakes" },
  { href: "/vocabulary", label: "Vocabulary" },
  { href: "/phrases", label: "Phrases" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <nav className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-amber-400 text-zinc-950 font-mono text-sm">DD</span>
          <span className="hidden sm:inline">DeutschDebug</span>
        </Link>
        <div className="flex flex-1 items-center justify-end gap-1 overflow-x-auto">
          {links.map((l) => {
            const active = pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={classNames(
                  "whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition",
                  active
                    ? "bg-zinc-800 text-zinc-50"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
