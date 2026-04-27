"use client";

import { classNames } from "@/lib/utils";
import type { ReactNode, ButtonHTMLAttributes, TextareaHTMLAttributes, InputHTMLAttributes } from "react";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={classNames("rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 sm:p-5", className)}>
      {children}
    </div>
  );
}

export function CardTitle({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">{children}</h2>
      {hint && <div className="text-xs text-zinc-500">{hint}</div>}
    </div>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg";
};

export function Button({ variant = "secondary", size = "md", className, children, ...rest }: ButtonProps) {
  const sizes: Record<string, string> = {
    sm: "px-2.5 py-1 text-xs",
    md: "px-3.5 py-1.5 text-sm",
    lg: "px-5 py-2.5 text-base",
  };
  const variants: Record<string, string> = {
    primary: "bg-amber-400 text-zinc-950 hover:bg-amber-300 disabled:bg-zinc-700 disabled:text-zinc-400",
    secondary: "bg-zinc-800 text-zinc-100 hover:bg-zinc-700 disabled:bg-zinc-900 disabled:text-zinc-500",
    ghost: "text-zinc-300 hover:bg-zinc-800",
    danger: "bg-rose-500/90 text-white hover:bg-rose-500 disabled:bg-zinc-800",
    success: "bg-emerald-500/90 text-zinc-950 hover:bg-emerald-400",
  };
  return (
    <button
      {...rest}
      className={classNames(
        "inline-flex items-center justify-center gap-2 rounded-md font-medium transition disabled:cursor-not-allowed",
        sizes[size],
        variants[variant],
        className
      )}
    >
      {children}
    </button>
  );
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...rest}
      className={classNames(
        "w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500",
        "focus:border-amber-400/40 focus:outline-none",
        className
      )}
    />
  );
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...rest}
      className={classNames(
        "w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500",
        "focus:border-amber-400/40 focus:outline-none",
        className
      )}
    />
  );
}

export function Badge({
  children,
  className,
  tone = "default",
}: {
  children: ReactNode;
  className?: string;
  tone?: "default" | "info" | "success" | "warning" | "danger";
}) {
  const tones: Record<string, string> = {
    default: "bg-zinc-800/80 text-zinc-200 border-zinc-700",
    info: "bg-sky-500/15 text-sky-200 border-sky-500/40",
    success: "bg-emerald-500/15 text-emerald-200 border-emerald-500/40",
    warning: "bg-amber-500/15 text-amber-200 border-amber-500/40",
    danger: "bg-rose-500/15 text-rose-200 border-rose-500/40",
  };
  return (
    <span className={classNames("inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}

export function EmptyState({ title, body }: { title: string; body: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-zinc-800 p-8 text-center text-sm text-zinc-500">
      <div className="font-medium text-zinc-300">{title}</div>
      <div className="mt-1">{body}</div>
    </div>
  );
}

export function Spinner() {
  return (
    <span
      className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-zinc-500 border-t-amber-400"
      aria-label="Loading"
    />
  );
}
