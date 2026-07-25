import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Sparkles,
  Shield,
  TrendingUp,
  Wallet,
  Activity,
  ArrowRight,
} from "lucide-react";
import { AnimatedNumber, RiskBadge, SectionHeading, StatCard } from "@/components/finos-ui";
import {
  ACCOUNTS,
  currency,
  flaggedTransactions,
  forecast,
  healthScore,
  monthlyBurn,
  monthlyRevenue,
  runwayMonths,
  SCENARIOS,
  spendByCategory,
  totalLiquidity,
} from "@/lib/finos-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Command — SOICA finOS" },
      { name: "description", content: "Real-time financial command center: liquidity, runway, health score, and scenario projections." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [scenarios, setScenarios] = useState<Set<string>>(new Set());
  const adjustment = useMemo(
    () => SCENARIOS.filter((s) => scenarios.has(s.id)).reduce((sum, s) => sum + s.monthlyDelta, 0),
    [scenarios],
  );
  const runway = runwayMonths(adjustment);
  const data = forecast(adjustment);
  const health = healthScore();
  const flagged = flaggedTransactions().slice(0, 4);
  const catSpend = spendByCategory().slice(0, 5);
  const maxCat = Math.max(...catSpend.map((c) => c.amount));

  const toggle = (id: string) => setScenarios((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  return (
    <div className="p-4 sm:p-8 max-w-[1400px] mx-auto space-y-8">
      <SectionHeading
        eyebrow="Command · Live"
        title="Good morning. Here's what changed."
        description="Balances, burn, and risk across every connected account — recomputed the moment new data lands."
        right={
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-primary animate-pulse" /> Synced 2m ago
          </div>
        }
      />

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total Liquidity"
          value={<AnimatedNumber value={totalLiquidity()} format={(n) => currency(n)} />}
          sub={`Across ${ACCOUNTS.length} accounts`}
          icon={<Wallet className="size-4" />}
          tone="primary"
          bar={0.68}
        />
        <StatCard
          label="Runway"
          value={<><AnimatedNumber value={runway} format={(n) => n.toFixed(1)} /> mo</>}
          sub={adjustment !== 0 ? `${adjustment > 0 ? "+" : ""}${currency(adjustment)}/mo applied` : "Baseline scenario"}
          icon={<TrendingUp className="size-4" />}
          tone="success"
          bar={Math.min(1, runway / 24)}
        />
        <StatCard
          label="Health Score"
          value={<AnimatedNumber value={health} format={(n) => Math.round(n).toString()} />}
          sub="Excellent · top decile"
          icon={<Activity className="size-4" />}
          tone="accent"
          bar={health / 100}
        />
        <StatCard
          label="Flagged Today"
          value={<AnimatedNumber value={flaggedTransactions().length} format={(n) => Math.round(n).toString()} />}
          sub="ScamShield review queue"
          icon={<Shield className="size-4" />}
          tone="muted"
        />
      </div>

      {/* Forecast + Scenarios */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Cashflow Forecast</p>
              <h3 className="mt-1 font-display font-bold text-lg">Next 6 months</h3>
            </div>
            <div className="text-xs text-muted-foreground">Burn: {currency(monthlyBurn())}/mo · Rev: {currency(monthlyRevenue())}/mo</div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(199 100% 40%)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="hsl(199 100% 40%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(36 100% 57%)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="hsl(36 100% 57%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(v) => `$${v}k`} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }}
                  formatter={(v: number) => [`$${v}k`, ""]}
                />
                <Area type="monotone" dataKey="actual" stroke="hsl(199 100% 40%)" fill="url(#g1)" strokeWidth={2} />
                <Area type="monotone" dataKey="projected" stroke="hsl(36 100% 57%)" fill="url(#g2)" strokeWidth={2} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 bg-card border border-border rounded-xl shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">What-if</p>
          <h3 className="mt-1 font-display font-bold text-lg">Try a scenario</h3>
          <p className="text-xs text-muted-foreground mt-1">Tap to stack — runway updates live.</p>
          <div className="mt-4 space-y-2">
            {SCENARIOS.map((s) => {
              const on = scenarios.has(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggle(s.id)}
                  className={
                    "w-full text-left p-3 rounded-lg border transition-all " +
                    (on ? "border-primary bg-primary/5 shadow-glow" : "border-border hover:border-primary/40 hover:bg-muted/40")
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold truncate">{s.label}</span>
                    <span className={"text-xs font-mono tabular-nums " + (s.monthlyDelta > 0 ? "text-primary" : "text-destructive")}>
                      {s.monthlyDelta > 0 ? "+" : ""}{currency(s.monthlyDelta)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          <Link to="/twin" className="mt-4 inline-flex items-center gap-1 text-xs text-primary font-semibold hover:underline">
            Open Financial Twin <ArrowRight className="size-3" />
          </Link>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="p-5 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">ScamShield</p>
              <h3 className="mt-1 font-display font-bold text-lg">Latest flagged transactions</h3>
            </div>
            <Link to="/shield" className="text-xs text-primary font-semibold hover:underline inline-flex items-center gap-1">
              View all <ArrowUpRight className="size-3" />
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {flagged.map((t) => (
              <li key={t.id} className="py-3 flex items-center gap-3">
                <div className="size-9 rounded-lg bg-muted grid place-items-center shrink-0">
                  <Shield className="size-4 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{t.merchant}</p>
                  <p className="text-xs text-muted-foreground truncate">{t.reasons[0]}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-mono font-semibold tabular-nums">{currency(t.amount)}</div>
                  <div className="mt-0.5"><RiskBadge risk={t.risk} /></div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-5 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Spend</p>
              <h3 className="mt-1 font-display font-bold text-lg">By category</h3>
            </div>
            <Link to="/insights" className="text-xs text-primary font-semibold hover:underline inline-flex items-center gap-1">
              Insights <ArrowUpRight className="size-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {catSpend.map((c) => (
              <div key={c.category}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold capitalize">{c.category}</span>
                  <span className="text-muted-foreground font-mono tabular-nums">{currency(c.amount)}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full gradient-primary rounded-full transition-all duration-700" style={{ width: `${(c.amount / maxCat) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20 flex items-start gap-2">
            <Sparkles className="size-4 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-foreground">SaaS is 34% higher than last month — Copilot suggests reviewing duplicate Datadog subscription.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
