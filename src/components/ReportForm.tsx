"use client";

import { useState } from "react";
import { Flag } from "lucide-react";

export function ReportForm({ cardSlug, cardName, fallbackEmail }: { cardSlug: string; cardName: string; fallbackEmail?: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "unavailable" | "error">("idle");
  const [field, setField] = useState("");
  const [details, setDetails] = useState("");
  const [url, setUrl] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ cardSlug, field, details, sourceUrl: url }) });
      if (res.status === 503) return setState("unavailable");
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
        <Flag size={14} /> Report incorrect information
      </button>
    );

  if (state === "done") return <p className="text-sm text-good">Thanks — your report was saved for review.</p>;

  const mailto = fallbackEmail ? `mailto:${fallbackEmail}?subject=${encodeURIComponent(`Correction: ${cardName}`)}&body=${encodeURIComponent(`Field: ${field}\n\n${details}\n\nSource: ${url}`)}` : null;

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-line p-4">
      <p className="text-sm font-medium">Report incorrect information — {cardName}</p>
      <input required value={field} onChange={(e) => setField(e.target.value)} placeholder="Which field? e.g. Annual fee" className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm" maxLength={120} />
      <textarea required value={details} onChange={(e) => setDetails(e.target.value)} placeholder="What's wrong, and what should it say?" rows={3} className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm" maxLength={2000} />
      <input value={url} onChange={(e) => setUrl(e.target.value)} type="url" placeholder="Official source URL (optional)" className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm" maxLength={500} />
      <p className="text-xs text-muted">Please don&apos;t include card numbers, PAN or any personal details.</p>
      <div className="flex items-center gap-3">
        <button disabled={state === "sending"} className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-bg disabled:opacity-50">{state === "sending" ? "Sending…" : "Submit report"}</button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-muted">Cancel</button>
      </div>
      {state === "unavailable" && (
        <p className="text-sm text-warn">
          Online reporting isn&apos;t connected on this deployment yet.{" "}
          {mailto ? <a className="underline" href={mailto}>Send it by email instead</a> : "Please contact the site owner."}
        </p>
      )}
      {state === "error" && <p className="text-sm text-bad">Couldn&apos;t send — please check the fields and try again.</p>}
    </form>
  );
}
