import { createFileRoute } from "@tanstack/react-router";
import { BUDGETS, spendByCategory, currency, categoryColor, monthlyIncome, monthlyExpenses } from "@/lib/finos-data";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { PiggyBank, Target, AlertTriangle, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/budget")({
  head: () => ({ meta: [
    { title: "Budget Planner · SOICA finOS" },
    { name: "description", content: "AI-created budgets, tracked live against real spending." },
    { property: "og:title", content: "Budget Planner · SOICA finOS" },
    { property: "og:description", content: "Set, track and adjust category budgets." },
  ]}),
  component: Budget,
});

function Budget() {
  const spent = spendByCategory();
  const totalBudget = BUDGETS.reduce((s, b) => s + b.monthly, 0);
  const totalSpent = spent.reduce((s, x) => s + x.amount, 0);
  const income = monthlyIncome();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Budget & Savings" title="Budget planner" description="AI creates budgets from your history; you tweak and track." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Budget" value={currency(totalBudget, { compact: true })} tone="primary" icon={<Target className="size-5" />} />
        <StatCard label="Spent This Month" value={currency(totalSpent, { compact: true })} tone="accent" bar={Math.min(1, totalSpent / totalBudget)} />
        <StatCard label="Remaining" value={currency(Math.max(0, totalBudget - totalSpent), { compact: true })} tone="success" />
        <StatCard label="After Income" value={currency(income - totalSpent, { compact: true })} tone="muted" icon={<PiggyBank className="size-5" />} sub="Available to save" />
      </div>

      <div className="space-y-3">
        {BUDGETS.map(b => {
          const s = spent.find(x => x.category === b.category)?.amount ?? 0;
          const pct = (s / b.monthly) * 100;
          const over = pct > 100;
          const near = pct > 80 && !over;
          const color = categoryColor(b.category);
          return (
            <div key={b.category} className="p-5 bg-card border border-border rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-lg text-lg grid place-items-center" style={{ background: `${color}20` }}>{b.icon}</div>
                  <div>
                    <p className="font-semibold capitalize">{b.category}</p>
                    <p className="text-xs text-muted-foreground">{currency(s)} of {currency(b.monthly)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {over && <span className="inline-flex items-center gap-1 text-xs text-destructive"><AlertTriangle className="size-3" /> Over</span>}
                  {near && <span className="inline-flex items-center gap-1 text-xs text-accent-foreground"><AlertTriangle className="size-3" /> Near limit</span>}
                  {!over && !near && <span className="inline-flex items-center gap-1 text-xs text-success"><CheckCircle2 className="size-3" /> On track</span>}
                  <span className="text-sm font-bold tabular-nums w-14 text-right">{Math.round(pct)}%</span>
                </div>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, pct)}%`, background: over ? "hsl(var(--destructive))" : color }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <p className="text-xs uppercase tracking-widest text-primary font-semibold">AI budget suggestion</p>
        <p className="mt-2 text-sm">Based on your last 3 months, a healthier split would be <span className="font-bold">50% needs / 30% wants / 20% savings</span>. That means moving <span className="font-bold">${Math.round(monthlyExpenses() * 0.05)}/mo</span> from dining and shopping into your Emergency Fund.</p>
        <button className="mt-4 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90">Apply suggestion</button>
      </div>
    </div>
  );
}
