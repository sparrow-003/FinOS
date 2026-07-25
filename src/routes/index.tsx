import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import {
  ArrowUpRight, Building2, LineChart as LineChartIcon, Shield, Sparkles,
  TrendingUp, Wallet, Zap,
} from "lucide-react";
import {
  ACCOUNTS, SCENARIOS, TRANSACTIONS, currency, flaggedTransactions,
  forecast, healthScore, monthlyBurn, monthlyRevenue, netBurn, runwayMonths,
  spendByCategory, totalLiquidity,
} from "@/lib/finos-data";
import { AnimatedNumber, RiskBadge, SectionHeading, StatCard } from "@/components/finos-ui";

export const Route = createFileRoute("/")({
  component: Command,
  head: () => ({
    meta: [
      { title: "Command · SOICA finOS" },
      { name: "description", content: "Live financial health, runway, cashflow forecast, and ScamShield risk monitoring across every account." },
      { property: "og:title", content: "Command · SOICA finOS" },
      { property: "og:description", content: "Real-time AI CFO command center." },
    ],
  }),
});

const CAT_COLORS: Record<string, string> = {
  payroll: "hsl(199 100% 40%)",
  cloud:   "hsl(210 100% 55%)",
  saas:    "hsl(280 68% 55%)",
  vendor:  "hsl(36 100% 57%)",
  tax:     "hsl(160 84% 39%)",
  revenue: "hsl(160 84% 39%)",
  transfer:"hsl(240 5% 46%)",
};

function Command() {
  const [scenarioId, setScenarioId] = useState<string | null>(null);
  const activeAdjustment = useMemo(() => {
    if (!scenarioId) return 0;
    return SCENARIOS.find((s) => s.id === scenarioId)?.monthlyDelta ?? 0;
  }, [scenarioId]);

  const chartData = useMemo(() => forecast(activeAdjustment), [activeAdjustment]);
  const rw = runwayMonths(activeAdjustment);
  const score = healthScore();
  const flagged = flaggedTransactions().slice(0, 4);
  const spend = spendByCategory().slice(0, 6);

  return (
    <div className="max-w-7xl mx-auto px-8 py-10">
      <SectionHeading
        eyebrow="Command · Live sync"
        title="Financial health is resilient."
        description="Runway expanded 3.2 months after Q3 tax optimization. Three accounts synced live, five modules ready."
        right={
          <div className="text-right shrink-0">
            <div className="text-5xl font-bold font-display tabular-nums leading-none">
              <AnimatedNumber value={score} format={(n) => Math.round(n).toString()} />
              <span className="text-xl text-muted-foreground font-medium">/100</span>
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/10 text-success text-[11px] font-semibold uppercase tracking-widest ring-1 ring-success/20">
              <TrendingUp className="size-3" strokeWidth={2.5} />
              Strong Trajectory
            </div>
          </div>
        }
      />

      {/* KPI grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard
          label="Projected Runway"
          icon={<TrendingUp className="size-4" strokeWidth={2} />}
          tone="primary"
          value={
            <>
              <AnimatedNumber value={rw} format={(n) => n.toFixed(1)} /> <span className="text-base text-muted-foreground font-medium">mo</span>
            </>
          }
          bar={Math.min(1, rw / 24)}
          sub={scenarioId ? "with scenario applied" : "+3.2 mo QoQ"}
        />
        <StatCard
          label="Total Liquidity"
          icon={<Wallet className="size-4" strokeWidth={2} />}
          tone="success"
          value={<AnimatedNumber value={totalLiquidity()} format={(n) => currency(n, { compact: true })} />}
          sub={`${ACCOUNTS.length} linked accounts`}
        />
        <StatCard
          label="Net Burn (Mo)"
          icon={<Zap className="size-4" strokeWidth={2} />}
          tone="accent"
          value={<AnimatedNumber value={Math.max(0, netBurn() - activeAdjustment)} format={(n) => currency(n, { compact: true })} />}
          sub={`Revenue ${currency(monthlyRevenue(), { compact: true })} · Spend ${currency(monthlyBurn(), { compact: true })}`}
        />
        <StatCard
          label="Fraud Flags · 7d"
          icon={<Shield className="size-4" strokeWidth={2} />}
          tone="primary"
          value={<AnimatedNumber value={flaggedTransactions().length} format={(n) => Math.round(n).toString()} />}
          sub={`${flaggedTransactions().filter((t) => t.risk >= 70).length} high-risk pending review`}
        />
      </div>

      {/* Forecast */}
      <div className="mb-10 bg-card border border-border rounded-2xl shadow-card overflow-hidden">
        <div className="flex items-center justify-between p-6 pb-2">
          <div>
            <h2 className="text-lg font-semibold font-display flex items-center gap-2">
              <LineChartIcon className="size-4 text-primary" />
              Cashflow Forecast
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              {scenarioId ? "Projection updates live as you toggle scenarios below." : "Six months forward · deterministic projection"}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-primary" />Actual</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-accent" />Projected</span>
          </div>
        </div>
        <div className="w-full h-72 px-2 pb-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 20, right: 20, bottom: 8, left: 0 }}>
              <defs>
                <linearGradient id="fillActual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(199 100% 40%)" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="hsl(199 100% 40%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="fillProj" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(36 100% 57%)" stopOpacity={0.24} />
                  <stop offset="100%" stopColor="hsl(36 100% 57%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="hsl(240 6% 90% / 0.6)" vertical={false} />
              <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fill: "hsl(240 5% 46%)", fontSize: 11 }} />
              <YAxis
                axisLine={false} tickLine={false}
                tick={{ fill: "hsl(240 5% 46%)", fontSize: 11 }}
                tickFormatter={(v) => `$${v}k`} width={56}
              />
              <Tooltip
                cursor={{ stroke: "hsl(199 100% 40% / 0.3)", strokeWidth: 1 }}
                contentStyle={{
                  background: "hsl(0 0% 100%)",
                  border: "1px solid hsl(240 6% 90%)",
                  borderRadius: 10,
                  fontSize: 12,
                  boxShadow: "0 4px 12px hsl(240 20% 6% / 0.08)",
                }}
                formatter={(v) => [v == null ? "—" : `$${v}k`, ""]}
              />
              <Area type="monotone" dataKey="actual" stroke="hsl(199 100% 40%)" strokeWidth={2.5} fill="url(#fillActual)" connectNulls={false} />
              <Area type="monotone" dataKey="projected" stroke="hsl(36 100% 57%)" strokeWidth={2.5} strokeDasharray="6 4" fill="url(#fillProj)" connectNulls={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two-column: flags + spend */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-10">
        <div className="lg:col-span-3 bg-card border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="p-6 pb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold font-display flex items-center gap-2">
                <Shield className="size-4 text-primary" />
                ScamShield · Live Risk Monitor
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                {flaggedTransactions().length} transactions above 40 risk score
              </p>
            </div>
            <Link
              to="/shield"
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              Open ScamShield <ArrowUpRight className="size-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {flagged.map((t) => (
              <div key={t.id} className="px-6 py-3 flex items-center gap-4 hover:bg-muted/40 transition-colors">
                <div className="size-9 rounded-lg bg-muted grid place-items-center text-[10px] font-bold text-muted-foreground shrink-0">
                  {t.merchant.slice(0, 3).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{t.merchant}</p>
                  <p className="text-xs text-muted-foreground truncate">{t.reasons[0]}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold tabular-nums font-mono">
                    {currency(t.amount, { sign: true })}
                  </p>
                  <div className="mt-1"><RiskBadge risk={t.risk} /></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-card border border-border rounded-2xl shadow-card p-6">
          <h3 className="text-base font-semibold font-display flex items-center gap-2 mb-1">
            <Sparkles className="size-4 text-accent" />
            Spend by Category
          </h3>
          <p className="text-xs text-muted-foreground mb-4">Last 15 days · normalized</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spend} layout="vertical" margin={{ left: 8, right: 12, top: 4, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis
                  dataKey="category" type="category" width={68}
                  tick={{ fill: "hsl(240 5% 46%)", fontSize: 11, textTransform: "capitalize" }}
                  axisLine={false} tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "hsl(199 100% 40% / 0.06)" }}
                  contentStyle={{
                    background: "hsl(0 0% 100%)",
                    border: "1px solid hsl(240 6% 90%)",
                    borderRadius: 10, fontSize: 12,
                  }}
                  formatter={(v: number) => currency(v)}
                />
                <Bar dataKey="amount" radius={[6, 6, 6, 6]}>
                  {spend.map((s) => <Cell key={s.category} fill={CAT_COLORS[s.category] ?? "hsl(199 100% 40%)"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Scenario strip */}
      <div className="mb-10 p-6 rounded-2xl gradient-glass border border-primary/15">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold font-display flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              Financial Twin · Quick Scenarios
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Toggle to project impact on runway. All numbers recompute deterministically.
            </p>
          </div>
          <Link to="/twin" className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1">
            Full simulator <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {SCENARIOS.map((s) => {
            const on = scenarioId === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setScenarioId(on ? null : s.id)}
                className={
                  "group px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border " +
                  (on
                    ? "bg-primary text-primary-foreground border-primary shadow-glow"
                    : "bg-card border-border hover:border-primary/40 hover:-translate-y-0.5")
                }
              >
                <span className="flex items-center gap-2">
                  {s.label}
                  <span className={"text-[11px] font-mono tabular-nums " + (on ? "text-primary-foreground/80" : "text-muted-foreground")}>
                    {s.monthlyDelta >= 0 ? "+" : "−"}${Math.abs(s.monthlyDelta / 1000).toFixed(1)}k/mo
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Account list */}
      <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
        <div className="p-6 pb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold font-display flex items-center gap-2">
              <Building2 className="size-4 text-primary" />
              Linked Accounts
            </h3>
            <p className="text-xs text-muted-foreground mt-1">Live sync via Banking API</p>
          </div>
          <Link to="/accounts" className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1">
            Manage <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border border-t border-border">
          {ACCOUNTS.map((a) => (
            <div key={a.id} className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-lg grid place-items-center text-primary-foreground text-xs font-bold" style={{ background: a.color }}>
                    {a.bank.slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{a.name}</p>
                    <p className="text-[11px] text-muted-foreground">{a.bank} · ••{a.last4}</p>
                  </div>
                </div>
                <span className="size-2 rounded-full bg-success animate-pulse" title="Live" />
              </div>
              <p className="text-2xl font-bold font-display tabular-nums">
                <AnimatedNumber value={a.balance} format={(n) => currency(n)} />
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {TRANSACTIONS.filter((t) => t.accountId === a.id).length} transactions this cycle
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
