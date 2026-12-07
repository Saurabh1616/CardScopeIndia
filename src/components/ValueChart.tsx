"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface ValueRow {
  name: string;
  rewards: number;
  fees: number;
  net: number;
}

const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** Net annual value per card. Positive bars in accent, negative in red. */
export function ValueChart({ rows, height = 260 }: { rows: ValueRow[]; height?: number }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer>
        <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis type="number" tickFormatter={(v) => (Math.abs(v) >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`)} stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="name" width={150} stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ fill: "var(--surface-2)" }}
            contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text)", fontSize: 12 }}
            formatter={(v, k) => [fmt(Number(v)), k === "net" ? "Net annual value" : String(k)]}
            labelStyle={{ color: "var(--text)" }}
          />
          <Bar dataKey="net" radius={[0, 4, 4, 0]} maxBarSize={22}>
            {rows.map((r) => <Cell key={r.name} fill={r.net >= 0 ? "var(--accent)" : "var(--bad)"} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
