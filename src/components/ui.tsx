import Link from "next/link";
import clsx from "clsx";
import type { ReactNode } from "react";
import type { Source, Verification } from "@/lib/types";
import { fmtDate } from "@/lib/site";
import { ExternalLink, ShieldCheck, AlertTriangle, CircleHelp, Calculator as CalcIcon } from "lucide-react";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("mx-auto w-full max-w-6xl px-4 sm:px-6", className)}>{children}</div>;
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="border-b border-line">
      <Container className="py-10 sm:py-14">
        {eyebrow && <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">{eyebrow}</p>}
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {children && <div className="mt-4 max-w-3xl text-muted">{children}</div>}
      </Container>
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("rounded-xl border border-line bg-surface", className)}>{children}</div>;
}

export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "good" | "warn" | "bad" | "accent"; className?: string }) {
  const tones = {
    neutral: "bg-surface-2 text-muted border-line",
    good: "bg-accent-soft text-good border-transparent",
    accent: "bg-accent-soft text-accent border-transparent",
    warn: "bg-warn-soft text-warn border-transparent",
    bad: "bg-bad-soft text-bad border-transparent",
  };
  return <span className={clsx("inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium", tones[tone], className)}>{children}</span>;
}

export function VerificationBadge({ v }: { v?: Verification }) {
  if (!v || v === "verified")
    return (
      <Badge tone="good" className="whitespace-nowrap">
        <ShieldCheck size={12} /> Official source
      </Badge>
    );
  if (v === "reported")
    return (
      <Badge tone="warn" className="whitespace-nowrap">
        <AlertTriangle size={12} /> Reported
      </Badge>
    );
  return (
    <Badge tone="neutral" className="whitespace-nowrap">
      <CalcIcon size={12} /> Estimate
    </Badge>
  );
}

export function NotVerified({ children = "Not verified" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm text-muted italic">
      <CircleHelp size={13} /> {children}
    </span>
  );
}

const tierLabel: Record<number, string> = { 1: "Official", 2: "Partner", 3: "Publication", 4: "Community" };
export function SourceList({ sources, compact }: { sources: Source[]; compact?: boolean }) {
  return (
    <ul className={clsx("divide-y divide-line", compact ? "text-sm" : "")}>
      {sources.map((s) => (
        <li key={s.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1.5 font-medium hover:text-accent">
              <span className="break-words">{s.title}</span>
              <ExternalLink size={13} className="mt-1 shrink-0" />
            </a>
            <p className="mt-0.5 text-xs text-muted">Supports: {s.fields.join(", ")}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted">
            <Badge tone={s.tier === 1 ? "good" : s.tier === 2 ? "accent" : s.tier === 3 ? "warn" : "neutral"}>
              Tier {s.tier} · {tierLabel[s.tier]}
            </Badge>
            <span>Accessed {fmtDate(s.accessed)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ButtonLink({ href, children, variant = "primary", className }: { href: string; children: ReactNode; variant?: "primary" | "ghost"; className?: string }) {
  return (
    <Link
      href={href}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition",
        variant === "primary" ? "bg-ink text-bg hover:opacity-90" : "border border-line bg-surface hover:border-muted",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="num mt-1 text-lg font-semibold">{value}</dd>
      {sub && <dd className="mt-0.5 text-xs text-muted">{sub}</dd>}
    </div>
  );
}
