import { createFileRoute } from "@tanstack/react-router";
import { cashflowForecast, monthlyIncome, monthlyExpenses, monthlySavings, totalLiquidity, currency } from "@/lib/finos-data";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/cashflow")({
  head: () => ({ meta: [
    { title: "Cash Flow · SOICA finOS" },
    { name: "description", content: "AI-projected cash flow with what-if scenarios." },
    { property: "og:title", content: "Cash Flow · SOICA finOS" },
    { property: "og:description", content: "Forecast your balance 6 months ahead." },
  ]}),
  component: Cash,
});

function Cash() {
  const [savings, setSavings] = useState(0);
  const base = cashflowForecast();
  const data = base.map(r => ({ ...r, projected: r.projected == null ? null : r.projected + savings * 1000 }));
  const end = data[data.length - 1].projected ?? 0;
  const lowBal = Math.min(...data.filter(d => d.projected != null).map(d => d.projected as number));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Analytics" title="Cash Flow Forecast" description="AI-projected balance, factoring in salary, bills, and recurring spend." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Balance today" value={currency(totalLiquidity(), { compact: true })} tone="primary" icon={<TrendingUp className="size-5" />} />
        <StatCard label="Balance in 6 mo" value={currency(end, { compact: true })} tone="success" />
        <StatCard label="Monthly net" value={currency(monthlyIncome() - monthlyExpenses(), { compact: true })} tone="accent" />
        <StatCard label="Projected low" value={currency(lowBal, { compact: true })} tone="muted" />
      </div>

      <div className="p-6 bg-card border border-border rounded-xl shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h2 className="font-bold font-display">12-month view</h2>
          <div className="flex items-center gap-3">
            <label className="text-xs text-muted-foreground">Extra savings: <span className="font-bold text-foreground">${savings}k/mo</span></label>
            <input type="range" min={0} max={2} step={0.1} value={savings} onChange={e => setSavings(+e.target.value)} className="w-40 accent-primary" />
          </div>
        </div>
        <div className="h-96">
          <ResponsiveContainer>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="cfArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={n => `$${(n/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: any) => currency(v as number)} />
              <Area type="monotone" dataKey="actual" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#cfArea)" name="Actual" />
              <Area type="monotone" dataKey="projected" stroke="hsl(var(--accent))" strokeWidth={2} strokeDasharray="4 4" fill="url(#cfArea)" fillOpacity={0.3} name="Projected" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-accent/10 to-transparent border border-accent/20">
        <p className="text-xs uppercase tracking-widest text-accent-foreground font-semibold mb-2">AI Forecast</p>
        <p className="text-sm">
          Based on current income and spend, your checking + savings balance in 30 days will be around <span className="font-bold">{currency((data[6]?.projected ?? 0), { compact: true })}</span>.
          Saving an extra <span className="font-bold">$500/mo</span> would grow your 6-month balance by <span className="font-bold">$3,000</span> and delay any low-balance risk by 2 months.
        </p>
      </div>
    </div>
  );
}
