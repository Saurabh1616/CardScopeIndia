"use client";

import { ArrowUpDown } from "lucide-react";

export function SortSelect({ value, onChange, options, label = "Sort by" }: { value: string; onChange: (v: string) => void; options: [string, string][]; label?: string }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <ArrowUpDown size={15} className="text-muted" />
      <span className="text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink focus:border-accent focus:outline-none">
        {options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
    </label>
  );
}
