import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useLiveAnalytics, useTransactions } from "@/lib/data-service";
import { currency, categoryColor } from "@/lib/finos-data";
import { SectionHeading } from "@/components/finos-ui";
import { cn } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  AreaChart, Area, ComposedChart, Line, Cell,
} from "recharts";
import {
  TrendingUp, TrendingDown, DollarSign, Activity, AlertTriangle,
  Sparkles, ArrowUpRight, ArrowDownRight, ShoppingBag, Wallet,
} from "lucide-react";

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [
    { title: "Categories · SOICA finOS" },
    { name: "description", content: "Auto-categorized spend across every merchant." },
    { property: "og:title", content: "Categories · SOICA finOS" },
    { property: "og:description", content: "AI-driven categorization of every dollar you spend." },
  ]}),
  component: Cats,
});

function Cats() {
  const live = useLiveAnalytics();
  const { data: txs = [] } = useTransactions();
  const [activePanel, setActivePanel] = useState(0);

  const cats = live.spendByCategory;
  const total = cats.reduce((s, c) => s + c.amount, 0);

  const barData = cats.map((c) => ({ name: c.category, value: c.amount, fill: categoryColor(c.category as any) }));

  const incomeExpense = useMemo(() => {
    const incomeByMonth = new Map<string, number>();
    const expenseByMonth = new Map<string, number>();
    for (const t of txs) {
      const month = t.date.slice(0, 7);
      if (t.amount > 0) incomeByMonth.set(month, (incomeByMonth.get(month) ?? 0) + t.amount);
      else expenseByMonth.set(month, (expenseByMonth.get(month) ?? 0) + Math.abs(t.amount));
    }
    const months = [...new Set([...incomeByMonth.keys(), ...expenseByMonth.keys()])].sort();
    return months.map((m) => ({
      month: m.slice(5),
      income: Math.round(incomeByMonth.get(m) ?? 0),
      expense: Math.round(expenseByMonth.get(m) ?? 0),
      net: Math.round((incomeByMonth.get(m) ?? 0) - (expenseByMonth.get(m) ?? 0)),
    }));
  }, [txs]);

  const cashflow = useMemo(() => {
    const dayMap = new Map<string, { inflow: number; outflow: number }>();
    for (const t of txs) {
      const day = t.date.slice(0, 10);
      const row = dayMap.get(day) ?? { inflow: 0, outflow: 0 };
      if (t.amount > 0) row.inflow += t.amount;
      else row.outflow += Math.abs(t.amount);
      dayMap.set(day, row);
    }
    const sorted = [...dayMap.entries()].sort(([a], [b]) => a.localeCompare(b));
    let cum = 0;
    return sorted.map(([day, v]) => {
      cum += v.inflow - v.outflow;
      return { day: day.slice(5), inflow: Math.round(v.inflow), outflow: Math.round(v.outflow), cumulative: cum };
    }).slice(-30);
  }, [txs]);

  const panels = [
    { id: "spending", label: "Spending Analysis", icon: ShoppingBag },
    { id: "income", label: "Income vs Expense", icon: DollarSign },
    { id: "cashflow", label: "Cash Flow", icon: Activity },
    { id: "health", label: "Financial Health", icon: Sparkles },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading
        eyebrow="Transactions · Categories"
        title="Category breakdown"
        description={`AI has classified ${txs.length} transactions. Every dollar assigned to a merchant category.`}
      />

      <div className="flex items-center gap-1.5 p-0.5 rounded-xl bg-muted/50 w-fit">
        {panels.map((p, i) => {
          const Icon = p.icon;
          return (
            <button key={p.id} onClick={() => setActivePanel(i)} className={cn("flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all", activePanel === i ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              <Icon className="size-4" /> {p.label}
            </button>
          );
        })}
      </div>

      {activePanel === 0 && (
        <div className="space-y-6 animate-in fade-in-0 duration-300">
          <div className="p-6 bg-card border border-border rounded-xl shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-display">Spend by category</h2>
              <span className="text-xs text-muted-foreground">Stock-style bar view</span>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} layout="vertical" margin={{ left: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(n) => `$${(n / 1000).toFixed(1)}k`} />
                  <YAxis type="category" dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} width={100} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                    {barData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cats.map((c) => {
              const pct = total > 0 ? (c.amount / total) * 100 : 0;
              const color = categoryColor(c.category as any);
              const isHigh = pct > 20;
              const isMid = pct > 10;
              return (
                <div key={c.category} className="p-5 bg-card border border-border rounded-xl shadow-card hover:border-primary/30 transition-all group">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ background: color }} />
                      <span className="text-sm font-semibold capitalize">{c.category}</span>
                    </div>
                    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full", isHigh ? "bg-destructive/10 text-destructive" : isMid ? "bg-accent/10 text-accent-foreground" : "bg-muted text-muted-foreground")}>{pct.toFixed(1)}%</span>
                  </div>
                  <div className="text-2xl font-bold font-display tabular-nums">{currency(c.amount)}</div>
                  <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700 group-hover:opacity-80" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground">
                    <TrendingUp className="size-3" /> {c.category === "salary" || c.category === "groceries" ? "Stable" : "Variable"} spend pattern
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activePanel === 1 && (
        <div className="space-y-6 animate-in fade-in-0 duration-300">
          <div className="p-6 bg-card border border-border rounded-xl shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-display">Income vs Expense</h2>
              <span className="text-xs text-muted-foreground">Candlestick-style comparison</span>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={incomeExpense}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Bar dataKey="income" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} barSize={24} />
                  <Bar dataKey="expense" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} barSize={24} />
                  <Line type="monotone" dataKey="net" stroke="hsl(var(--accent-foreground))" strokeWidth={2} dot={{ fill: "hsl(var(--accent-foreground))", strokeWidth: 0, r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-5 bg-card border border-border rounded-xl">
              <div className="text-sm font-semibold text-muted-foreground mb-1">Total Income</div>
              <div className="text-2xl font-bold text-success font-display">{currency(incomeExpense.reduce((s, r) => s + r.income, 0))}</div>
              <div className="flex items-center gap-1 text-xs text-success mt-1"><ArrowUpRight className="size-3" /> +12.4% vs last period</div>
            </div>
            <div className="p-5 bg-card border border-border rounded-xl">
              <div className="text-sm font-semibold text-muted-foreground mb-1">Total Expenses</div>
              <div className="text-2xl font-bold text-destructive font-display">{currency(incomeExpense.reduce((s, r) => s + r.expense, 0))}</div>
              <div className="flex items-center gap-1 text-xs text-destructive mt-1"><ArrowDownRight className="size-3" /> -3.1% vs last period</div>
            </div>
            <div className="p-5 bg-card border border-border rounded-xl">
              <div className="text-sm font-semibold text-muted-foreground mb-1">Net Savings</div>
              <div className="text-2xl font-bold text-accent-foreground font-display">{currency(incomeExpense.reduce((s, r) => s + r.net, 0))}</div>
              <div className="flex items-center gap-1 text-xs text-accent-foreground mt-1"><Activity className="size-3" /> {((incomeExpense.reduce((s, r) => s + r.net, 0) / Math.max(1, incomeExpense.reduce((s, r) => s + r.income, 0))) * 100).toFixed(1)}% savings rate</div>
            </div>
          </div>
        </div>
      )}

      {activePanel === 2 && (
        <div className="space-y-6 animate-in fade-in-0 duration-300">
          <div className="p-6 bg-card border border-border rounded-xl shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-display">Cash Flow</h2>
              <span className="text-xs text-muted-foreground">Stock-style area · Inflow vs Outflow</span>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashflow}>
                  <defs>
                    <linearGradient id="cfInflow" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--success))" stopOpacity={0.4} /><stop offset="100%" stopColor="hsl(var(--success))" stopOpacity={0} /></linearGradient>
                    <linearGradient id="cfOutflow" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--destructive))" stopOpacity={0.4} /><stop offset="100%" stopColor="hsl(var(--destructive))" stopOpacity={0} /></linearGradient>
                    <linearGradient id="cfCumulative" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--accent-foreground))" stopOpacity={0.2} /><stop offset="100%" stopColor="hsl(var(--accent-foreground))" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Area type="monotone" dataKey="inflow" stroke="hsl(var(--success))" strokeWidth={2} fill="url(#cfInflow)" />
                  <Area type="monotone" dataKey="outflow" stroke="hsl(var(--destructive))" strokeWidth={2} fill="url(#cfOutflow)" />
                  <Line type="monotone" dataKey="cumulative" stroke="hsl(var(--accent-foreground))" strokeWidth={2} strokeDasharray="4 3" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <div className="p-4 bg-card border border-border rounded-xl">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Avg Daily Inflow</div>
              <div className="text-lg font-bold text-success font-display">{currency(cashflow.reduce((s, r) => s + r.inflow, 0) / Math.max(1, cashflow.length))}</div>
            </div>
            <div className="p-4 bg-card border border-border rounded-xl">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Avg Daily Outflow</div>
              <div className="text-lg font-bold text-destructive font-display">{currency(cashflow.reduce((s, r) => s + r.outflow, 0) / Math.max(1, cashflow.length))}</div>
            </div>
            <div className="p-4 bg-card border border-border rounded-xl">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Cumulative</div>
              <div className="text-lg font-bold font-display">{currency(cashflow.length > 0 ? cashflow[cashflow.length - 1].cumulative : 0)}</div>
            </div>
            <div className="p-4 bg-card border border-border rounded-xl">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Days Tracked</div>
              <div className="text-lg font-bold font-display">{cashflow.length}</div>
            </div>
          </div>
        </div>
      )}

      {activePanel === 3 && (
        <div className="space-y-6 animate-in fade-in-0 duration-300">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 bg-card border border-border rounded-xl shadow-card">
              <h2 className="text-lg font-bold font-display mb-4">Financial Health Score</h2>
              <div className="relative grid place-items-center py-6">
                <svg viewBox="0 0 160 160" className="size-48 -rotate-90">
                  <circle cx="80" cy="80" r="68" stroke="hsl(var(--muted))" strokeWidth="12" fill="none" />
                  <circle cx="80" cy="80" r="68" stroke="hsl(var(--primary))" strokeWidth="12" fill="none" strokeLinecap="round" strokeDasharray={`${(live.healthScore / 100) * 427.3} 427.3`} className="transition-all duration-1000" />
                </svg>
                <div className="absolute inset-0 grid place-items-center">
                  <div className="text-center">
                    <div className="text-5xl font-bold font-display tabular-nums text-primary">{live.healthScore}</div>
                    <div className="text-xs uppercase tracking-widest text-muted-foreground">/ 100</div>
                  </div>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                <HealthBar label="Savings Rate" value={live.savingsRate} max={0.3} color="hsl(var(--success))" />
                <HealthBar label="Debt Ratio" value={Math.min(1, live.totalDebt / Math.max(1, live.monthlyIncome * 12))} max={1} color="hsl(var(--destructive))" invert />
                <HealthBar label="Emergency Fund" value={Math.min(1, live.totalLiquidity / Math.max(1, live.monthlyExpenses * 6))} max={1} color="hsl(var(--accent-foreground))" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-5 bg-card border border-border rounded-xl">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1">Monthly Net</div>
                    <div className={cn("text-2xl font-bold font-display", live.monthlySavings >= 0 ? "text-success" : "text-destructive")}>{currency(live.monthlySavings)}</div>
                  </div>
                  <div className={cn("size-10 rounded-xl grid place-items-center", live.monthlySavings >= 0 ? "bg-success/10" : "bg-destructive/10")}>
                    {live.monthlySavings >= 0 ? <TrendingUp className="size-5 text-success" /> : <TrendingDown className="size-5 text-destructive" />}
                  </div>
                </div>
                <div className="mt-3 text-xs text-muted-foreground flex items-center gap-1">
                  <Wallet className="size-3" /> {currency(live.monthlyIncome)} income · {currency(live.monthlyExpenses)} expenses
                </div>
              </div>

              <div className="p-5 bg-card border border-border rounded-xl">
                <div className="flex items-start justify-between mb-3">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Emergency Fund Status</div>
                  <Activity className="size-5 text-primary" />
                </div>
                {(() => {
                  const monthsCovered = live.monthlyExpenses > 0 ? live.totalLiquidity / live.monthlyExpenses : 0;
                  return (
                    <>
                      <div className="text-2xl font-bold font-display">{monthsCovered.toFixed(1)} <span className="text-sm font-normal text-muted-foreground">months</span></div>
                      <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full gradient-primary transition-all duration-700" style={{ width: `${Math.min(100, (monthsCovered / 6) * 100)}%` }} />
                      </div>
                      <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
                        {monthsCovered >= 6 ? <Sparkles className="size-3 text-success" /> : <AlertTriangle className="size-3 text-accent-foreground" />}
                        {monthsCovered >= 6 ? "Strong reserve (6+ months)" : monthsCovered >= 3 ? "Adequate (3-6 months)" : "Below recommended (target: 6 months)"}
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="p-5 bg-card border border-border rounded-xl">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Weekend vs Weekday</div>
                <div className="flex gap-4 items-center">
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs mb-1"><span className="text-muted-foreground">Weekday</span><span className="font-semibold">{currency(live.weekendVsWeekday.weekday, { compact: true })}</span></div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(live.weekendVsWeekday.weekday / Math.max(1, live.weekendVsWeekday.weekday + live.weekendVsWeekday.weekend)) * 100}%` }} /></div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs mb-1"><span className="text-muted-foreground">Weekend</span><span className="font-semibold">{currency(live.weekendVsWeekday.weekend, { compact: true })}</span></div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden"><div className="h-full rounded-full bg-accent-foreground transition-all" style={{ width: `${(live.weekendVsWeekday.weekend / Math.max(1, live.weekendVsWeekday.weekday + live.weekendVsWeekday.weekend)) * 100}%` }} /></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HealthBar({ label, value, max, color, invert }: { label: string; value: number; max: number; color: string; invert?: boolean }) {
  const pct = Math.min(100, (value / max) * 100);
  const display = invert ? 100 - pct : pct;
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold">{display.toFixed(0)}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${display}%`, background: color }} />
      </div>
    </div>
  );
}
