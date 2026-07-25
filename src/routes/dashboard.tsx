import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  Wallet, TrendingUp, TrendingDown, PiggyBank, CreditCard, Landmark,
  ArrowUpRight, ArrowDownRight, Calendar, Sparkles, BrainCircuit,
  Activity, BarChart3,
} from "lucide-react";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import { currency, categoryColor } from "@/lib/finos-data";
import { useQuery } from "@tanstack/react-query";
import { useAccounts, useLiveAnalytics, useGoals, useTransactions } from "@/lib/data-service";
import { AnimatedNumber, StatCard, SectionHeading } from "@/components/finos-ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Dashboard · SOICA finOS" },
    { name: "description", content: "Live financial command center with real-time market-style data." },
  ]}),
  component: Dashboard,
});

function Dashboard() {
  const { data: accounts = [] } = useAccounts();
  const { data: allTxns = [] } = useTransactions();
  const live = useLiveAnalytics();
  const { data: goals = [] } = useGoals();
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("30d");
  const { data: prediction } = useQuery({
    queryKey: ["dash-pred", live.monthlyExpenses],
    queryFn: async () => {
      const { getPrediction } = await import("@/lib/ml.functions");
      return getPrediction({ data: { values: Array.from({ length: 30 }, (_, i) => (live.monthlyExpenses || 1000) * (1 + Math.sin(i / 7) * 0.1 + (i / 30) * 0.05)), periods: 7 } });
    },
    enabled: live.monthlyExpenses > 0,
    staleTime: 60000,
  });

  const { data: recs } = useQuery({
    queryKey: ["dash-rec", allTxns.length],
    queryFn: async () => {
      const { getRecurringTxns } = await import("@/lib/ml.functions");
      return getRecurringTxns({ data: { transactions: allTxns.map((t: { merchant: string; amount: number; date: string }) => ({ merchant: t.merchant, amount: Math.abs(t.amount), date: t.date })) } });
    },
    enabled: allTxns.length > 0,
    staleTime: 60000,
  });

  const cats = live.spendByCategory.slice(0, 6);
  const forecastData = live.cashflowForecast;
  const cc = accounts.filter((a) => a.type === "credit");
  const loans = accounts.filter((a) => a.type === "loan");
  const invest = accounts.filter((a) => a.type === "investment");

  const now = Date.now();
  const rangeMs = timeRange === "7d" ? 604800000 : timeRange === "30d" ? 2592000000 : 7776000000;
  const filteredTxns = allTxns.filter((t: { date: string }) => now - new Date(t.date).getTime() < rangeMs);
  const recentTx = filteredTxns.slice(0, 8) as { id: string; merchant: string; category: string; amount: number; date: string }[];
  const inflow = filteredTxns.filter((t: { amount: number }) => t.amount > 0).reduce((s: number, t: { amount: number }) => s + t.amount, 0);
  const outflow = Math.abs(filteredTxns.filter((t: { amount: number }) => t.amount < 0).reduce((s: number, t: { amount: number }) => s + t.amount, 0));

  const dailyData = useMemo(() => {
    const days: { day: string; amount: number; color: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const dayStr = d.toLocaleDateString("en", { weekday: "short" });
      const dayTxns = allTxns.filter((t: { date: string }) => new Date(t.date).toDateString() === d.toDateString());
      const total = dayTxns.reduce((s: number, t: { amount: number }) => s + Math.abs(t.amount), 0);
      const prevDayTxns = allTxns.filter((t: { date: string }) => new Date(t.date).toDateString() === new Date(now - (i + 1) * 86400000).toDateString());
      const prevTotal = prevDayTxns.reduce((s: number, t: { amount: number }) => s + Math.abs(t.amount), 0);
      days.push({ day: dayStr, amount: total, color: total >= prevTotal ? "hsl(var(--success))" : "hsl(var(--destructive))" });
    }
    return days;
  }, [allTxns]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <SectionHeading eyebrow="Command Center" title="Live Dashboard" description="Real-time market-style financial data." />
        <div className="flex items-center gap-2 text-xs">
          {(["7d", "30d", "90d"] as const).map((r) => (
            <button key={r} onClick={() => setTimeRange(r)} className={cn("px-3 py-1.5 rounded-lg font-semibold border transition-all", timeRange === r ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:border-primary/40")}>{r}</button>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-card border border-border overflow-hidden">
        <div className="flex items-center gap-6 animate-fade-in">
          <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest"><Activity className="size-3" /> LIVE</div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground">Net Worth</span>
            <span className="text-lg font-bold font-display tabular-nums">{currency(live.netWorth, { compact: true })}</span>
          </div>
          <div className="flex gap-1 items-end h-6 ml-auto">
            {dailyData.map((d, i) => (
              <div key={i} className="w-3 rounded-t" style={{ height: `${Math.max(4, (d.amount / Math.max(...dailyData.map((x) => x.amount))) * 24)}px`, background: d.color, opacity: 0.7 }} title={`${d.day}: $${d.amount.toFixed(0)}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Net Worth" tone="primary" icon={<Wallet className="size-5" />} value={<AnimatedNumber value={live.netWorth} format={(n) => currency(n, { compact: true })} />} sub="Assets − liabilities" />
        <StatCard label="Available Cash" tone="success" icon={<PiggyBank className="size-5" />} value={<AnimatedNumber value={live.totalLiquidity} format={(n) => currency(n, { compact: true })} />} sub="Checking + savings" />
        <StatCard label="Monthly Income" tone="accent" icon={<TrendingUp className="size-5" />} value={<AnimatedNumber value={live.monthlyIncome} format={(n) => currency(n, { compact: true })} />} sub="Salary + freelance" />
        <StatCard label="Monthly Expenses" tone="muted" icon={<TrendingDown className="size-5" />} value={<AnimatedNumber value={live.monthlyExpenses} format={(n) => currency(n, { compact: true })} />} sub={`Savings: ${currency(live.monthlySavings, { compact: true })}/mo`} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">AI Cash Flow Forecast</p>
              <h2 className="text-lg font-bold font-display">Next 6 months</h2>
            </div>
            <Link to="/cashflow" className="text-xs text-primary hover:underline">Open →</Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData}>
                <defs><linearGradient id="dashArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v, { compact: true })} />
                <Area type="monotone" dataKey="actual" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#dashArea)" />
                <Area type="monotone" dataKey="projected" stroke="hsl(var(--accent))" strokeWidth={2} strokeDasharray="4 4" fill="url(#dashArea)" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">Financial Health</p>
              <h2 className="text-lg font-bold font-display">Your score</h2>
            </div>
            <Link to="/health" className="text-xs text-primary hover:underline">Details →</Link>
          </div>
          <div className="relative grid place-items-center py-4">
            <svg viewBox="0 0 120 120" className="size-40 -rotate-90">
              <circle cx="60" cy="60" r="52" stroke="hsl(var(--muted))" strokeWidth="10" fill="none" />
              <circle cx="60" cy="60" r="52" stroke="hsl(var(--primary))" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray={`${(live.healthScore / 100) * 326.7} 326.7`} className="transition-all duration-1000" />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <div className="text-4xl font-bold font-display tabular-nums">{live.healthScore}</div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">/ 100</div>
              </div>
            </div>
          </div>
          <div className="mt-4 space-y-1.5 text-xs">
            <Row label="Savings rate" value={live.savingsRate >= 0.2 ? "Excellent" : live.savingsRate >= 0.1 ? "Good" : "Fair"} tone={live.savingsRate >= 0.2 ? "success" : live.savingsRate >= 0.1 ? "warn" : "danger"} />
            <Row label="Debt ratio" value={live.totalDebt > 0 ? `${Math.round((live.totalDebt / (live.netWorth || 1)) * 100)}%` : "None"} tone={live.totalDebt > live.totalLiquidity ? "danger" : live.totalDebt > 0 ? "warn" : "success"} />
            <Row label="Monthly net" value={currency(live.monthlyIncome - live.monthlyExpenses)} tone={live.monthlyIncome > live.monthlyExpenses ? "success" : "danger"} />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        <MiniCard title="Credit Cards" icon={<CreditCard className="size-4" />} link="/accounts">
          {cc.length === 0 && <p className="text-xs text-muted-foreground">No credit cards linked</p>}
          {cc.map((c) => (
            <div key={c.id} className="flex items-center justify-between text-xs py-1.5">
              <div><div className="font-medium">{c.bank}</div><div className="text-muted-foreground">•••• {c.last4}</div></div>
              <div className="text-right"><div className="font-semibold text-destructive">{currency(c.balance)}</div><div className="text-[10px] text-muted-foreground">/ {currency(c.limit ?? 0, { compact: true })}</div></div>
            </div>
          ))}
        </MiniCard>
        <MiniCard title="Loans" icon={<Landmark className="size-4" />} link="/accounts">
          {loans.length === 0 && <p className="text-xs text-muted-foreground">No loans</p>}
          {loans.map((l) => (
            <div key={l.id} className="flex items-center justify-between text-xs py-1.5">
              <div><div className="font-medium">{l.bank}</div><div className="text-muted-foreground">{l.apr}% APR</div></div>
              <div className="font-semibold text-destructive">{currency(l.balance)}</div>
            </div>
          ))}
          <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground">Total debt: <span className="font-semibold text-foreground">{currency(live.totalDebt, { compact: true })}</span></div>
        </MiniCard>
        <MiniCard title="Investments" icon={<TrendingUp className="size-4" />} link="/accounts">
          {invest.length === 0 && <p className="text-xs text-muted-foreground">No investments linked</p>}
          {invest.map((i) => (
            <div key={i.id} className="flex items-center justify-between text-xs py-1.5">
              <div><div className="font-medium">{i.bank}</div><div className="text-muted-foreground">{i.name}</div></div>
              <div className="text-right"><div className="font-semibold text-primary">{currency(i.balance, { compact: true })}</div><div className="text-[10px] text-success">+2.4% MTD</div></div>
            </div>
          ))}
          <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground">Total invested: <span className="font-semibold text-foreground">{currency(live.totalInvestments, { compact: true })}</span></div>
        </MiniCard>
        <MiniCard title="Spending Prediction" icon={<BrainCircuit className="size-4 text-accent-foreground" />} link="/insights">
          {prediction ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs"><span className="text-muted-foreground">Next month</span><span className="font-semibold">{prediction.nextValue ? `$${Math.round(prediction.nextValue)}` : "—"}</span></div>
              <div className="flex items-center justify-between text-xs"><span className="text-muted-foreground">Confidence</span><span className="font-semibold">{(prediction.confidence * 100).toFixed(0)}%</span></div>
              <div className="flex items-center justify-between text-xs"><span className="text-muted-foreground">Trend</span><span className={cn("font-semibold capitalize", prediction.trend === "up" ? "text-destructive" : prediction.trend === "down" ? "text-success" : "")}>{prediction.trend}</span></div>
              <div className="mt-2 pt-2 border-t border-border">
                <div className="flex gap-1 items-end h-8">
                  {prediction.forecast.slice(0, 7).map((f, i) => {
                    const h = f.predicted ? Math.min(100, (f.predicted / (prediction.nextValue || 1)) * 80) : 0;
                    return <div key={i} className="flex-1 bg-primary/20 rounded-t transition-all duration-500" style={{ height: `${Math.max(8, h)}%` }} />;
                  })}
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground mt-1"><span>Now</span><span>+7 days</span></div>
              </div>
            </div>
          ) : <p className="text-xs text-muted-foreground">Sync to see ML predictions.</p>}
        </MiniCard>
      </div>

      <div className="p-5 bg-card border border-border rounded-xl">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold font-display text-sm">Daily spending (last 7 days)</h2>
          <BarChart3 className="size-4 text-muted-foreground" />
        </div>
        <div className="flex items-end gap-2 h-24">
          {dailyData.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[9px] text-muted-foreground">${d.amount.toFixed(0)}</span>
              <div className="w-full rounded-t transition-all duration-300" style={{ height: `${Math.max(4, (d.amount / Math.max(...dailyData.map((x) => x.amount))) * 80)}%`, background: d.color }} />
              <span className="text-[9px] text-muted-foreground">{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      {recs && recs.filter((r) => r.isRecurring).length > 0 && (
        <div className="p-5 bg-card border border-border rounded-xl">
          <h2 className="font-bold font-display text-sm mb-3">Detected recurring payments</h2>
          <div className="grid md:grid-cols-3 gap-3">
            {recs.filter((r) => r.isRecurring).slice(0, 6).map((r) => (
              <div key={r.merchant} className="p-3 rounded-lg bg-muted/50 text-xs">
                <p className="font-semibold truncate">{r.merchant}</p>
                <p className="text-muted-foreground">{currency(r.avgAmount)} · {r.frequency.toFixed(1)}/mo</p>
                <div className="mt-1 h-1 bg-muted rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${r.confidence * 100}%`, background: r.confidence > 0.8 ? "hsl(var(--success))" : "hsl(var(--accent-foreground))" }} /></div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold font-display">Recent transactions</h2>
            <Link to="/transactions" className="text-xs text-primary hover:underline">See all →</Link>
          </div>
          {recentTx.length > 0 ? (
            <div className="divide-y divide-border">
              {recentTx.map((t) => (
                <div key={t.id} className="py-2.5 flex items-center gap-3">
                  <div className="size-9 rounded-lg grid place-items-center text-xs font-bold" style={{ background: `${categoryColor(t.category as any)}20`, color: categoryColor(t.category as any) }}>{t.merchant.slice(0, 2).toUpperCase()}</div>
                  <div className="flex-1 min-w-0"><div className="text-sm font-medium truncate">{t.merchant}</div><div className="text-xs text-muted-foreground capitalize">{t.category} · {new Date(t.date).toLocaleDateString()}</div></div>
                  <div className={"text-sm font-semibold tabular-nums " + (t.amount > 0 ? "text-success" : "")}>{t.amount > 0 ? <ArrowUpRight className="inline size-3" /> : <ArrowDownRight className="inline size-3" />}{currency(t.amount)}</div>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-muted-foreground py-4 text-center">No transactions in this range.</p>}
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-card border border-border rounded-xl shadow-card">
            <h2 className="text-sm font-bold font-display flex items-center gap-2 mb-3"><Calendar className="size-4 text-primary" /> {timeRange} summary</h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Inflow</span><span className="font-semibold text-success">{currency(inflow)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Outflow</span><span className="font-semibold text-destructive">{currency(outflow)}</span></div>
              <div className="flex justify-between border-t border-border pt-2"><span className="text-muted-foreground">Net</span><span className={"font-semibold " + (inflow - outflow >= 0 ? "text-success" : "text-destructive")}>{currency(inflow - outflow)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Transactions</span><span className="font-semibold">{filteredTxns.length}</span></div>
            </div>
          </div>
          <div className="p-6 bg-card border border-border rounded-xl shadow-card">
            <h2 className="text-sm font-bold font-display flex items-center gap-2 mb-3"><Sparkles className="size-4 text-accent" /> Savings goals</h2>
            <Link to="/goals" className="text-xs text-primary hover:underline block mb-2">Open →</Link>
            <div className="space-y-3">
              {goals.slice(0, 3).map((g) => {
                const pct = Math.round((g.saved / g.target) * 100);
                return (<div key={g.id}><div className="flex items-center justify-between text-xs mb-1"><span className="font-medium">{g.emoji} {g.name}</span><span className="text-muted-foreground tabular-nums">{pct}%</span></div><div className="h-1.5 bg-muted rounded-full overflow-hidden"><div className="h-full gradient-primary transition-all duration-700" style={{ width: `${pct}%` }} /></div></div>);
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 via-accent/5 to-transparent border border-primary/20">
        <div className="flex items-start gap-4">
          <div className="size-10 rounded-xl gradient-primary grid place-items-center shrink-0"><Sparkles className="size-5 text-primary-foreground" /></div>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">AI Insight</p>
            <p className="text-sm">You spend approximately <span className="font-bold">{currency(cats.find((c) => c.category === "Food & Dining")?.amount ?? cats.find((c) => c.category === "dining")?.amount ?? 380)}</span> per month on dining. Cooking at home 2 extra days each week could save around <span className="font-bold text-primary">$80/mo</span>.</p>
            <div className="mt-3 flex gap-2">
              <Link to="/assistant" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90">Ask the assistant</Link>
              <Link to="/recommendations" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-semibold hover:bg-muted">See recommendations</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone: "success" | "warn" | "danger" }) {
  const c = tone === "success" ? "text-success" : tone === "warn" ? "text-accent-foreground" : "text-destructive";
  return <div className="flex items-center justify-between"><span className="text-muted-foreground">{label}</span><span className={"font-semibold " + c}>{value}</span></div>;
}

function MiniCard({ title, icon, link, children }: { title: string; icon: React.ReactNode; link: string; children: React.ReactNode }) {
  return <div className="p-5 bg-card border border-border rounded-xl shadow-card"><div className="flex items-center justify-between mb-3"><div className="flex items-center gap-2 text-sm font-bold font-display">{icon}{title}</div><Link to={link} className="text-xs text-primary hover:underline">Open</Link></div><div>{children}</div></div>;
}
