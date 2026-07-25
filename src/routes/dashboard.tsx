import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  CreditCard,
  Landmark,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Sparkles,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  TRANSACTIONS,
  BILLS,
  GOALS,
  NOTIFICATIONS,
  monthlyIncome,
  monthlyExpenses,
  monthlySavings,
  healthScore,
  cashflowForecast,
  spendByCategory,
  currency,
  categoryColor,
} from "@/lib/finos-data";
import { useAccounts, useAccountAnalytics } from "@/lib/data-service";
import { AnimatedNumber, StatCard, SectionHeading } from "@/components/finos-ui";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · SOICA finOS" },
      { name: "description", content: "Your unified financial life at a glance." },
      { property: "og:title", content: "Dashboard · SOICA finOS" },
      {
        property: "og:description",
        content: "Balances, cash flow, bills, goals, and AI insights in one view.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { data: accounts = [] } = useAccounts();
  const analytics = useAccountAnalytics();
  const cats = spendByCategory().slice(0, 6);
  const forecastData = cashflowForecast();
  const cc = accounts.filter((a) => a.type === "credit");
  const loans = accounts.filter((a) => a.type === "loan");
  const invest = accounts.filter((a) => a.type === "investment");
  const upcoming = BILLS.slice(0, 4);
  const recentTx = TRANSACTIONS.slice(0, 6);
  const score = healthScore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading
        eyebrow="Command Center"
        title="Good afternoon 👋"
        description="Every account, bill, and goal — one live view. AI is watching the details."
      />

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Net Worth"
          tone="primary"
          icon={<Wallet className="size-5" />}
          value={
            <AnimatedNumber
              value={analytics.netWorth}
              format={(n) => currency(n, { compact: true })}
            />
          }
          sub="Assets − liabilities across all accounts"
        />
        <StatCard
          label="Available Cash"
          tone="success"
          icon={<PiggyBank className="size-5" />}
          value={
            <AnimatedNumber
              value={analytics.totalLiquidity}
              format={(n) => currency(n, { compact: true })}
            />
          }
          sub="Checking + savings"
        />
        <StatCard
          label="Monthly Income"
          tone="accent"
          icon={<TrendingUp className="size-5" />}
          value={
            <AnimatedNumber
              value={monthlyIncome()}
              format={(n) => currency(n, { compact: true })}
            />
          }
          sub="Salary + freelance"
        />
        <StatCard
          label="Monthly Expenses"
          tone="muted"
          icon={<TrendingDown className="size-5" />}
          value={
            <AnimatedNumber
              value={monthlyExpenses()}
              format={(n) => currency(n, { compact: true })}
            />
          }
          sub={`Savings: ${currency(monthlySavings(), { compact: true })}/mo`}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Cashflow forecast */}
        <div className="lg:col-span-2 p-6 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">
                AI Cash Flow Forecast
              </p>
              <h2 className="text-lg font-bold font-display">Next 6 months</h2>
            </div>
            <Link to="/cashflow" className="text-xs text-primary hover:underline">
              Open →
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData}>
                <defs>
                  <linearGradient id="dashArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => currency(v, { compact: true })}
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#dashArea)"
                />
                <Area
                  type="monotone"
                  dataKey="projected"
                  stroke="hsl(var(--accent))"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="url(#dashArea)"
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Health score */}
        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">
                Financial Health
              </p>
              <h2 className="text-lg font-bold font-display">Your score</h2>
            </div>
            <Link to="/health" className="text-xs text-primary hover:underline">
              Details →
            </Link>
          </div>
          <div className="relative grid place-items-center py-4">
            <svg viewBox="0 0 120 120" className="size-40 -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="52"
                stroke="hsl(var(--muted))"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r="52"
                stroke="hsl(var(--primary))"
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${(score / 100) * 326.7} 326.7`}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <div className="text-4xl font-bold font-display tabular-nums">{score}</div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  / 100
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 space-y-1.5 text-xs">
            <Row label="Savings rate" value="Good" tone="success" />
            <Row label="Debt ratio" value="Fair" tone="warn" />
            <Row label="Emergency fund" value="Strong" tone="success" />
          </div>
        </div>
      </div>

      {/* Row: cards, loans, investments */}
      <div className="grid md:grid-cols-3 gap-4">
        <MiniCard title="Credit Cards" icon={<CreditCard className="size-4" />} link="/accounts">
          {cc.map((c) => (
            <div key={c.id} className="flex items-center justify-between text-xs py-1.5">
              <div>
                <div className="font-medium">
                  {c.bank} · {c.name}
                </div>
                <div className="text-muted-foreground">•••• {c.last4}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-destructive">{currency(c.balance)}</div>
                <div className="text-[10px] text-muted-foreground">
                  / {currency(c.limit ?? 0, { compact: true })}
                </div>
              </div>
            </div>
          ))}
        </MiniCard>
        <MiniCard title="Loans" icon={<Landmark className="size-4" />} link="/accounts">
          {loans.map((l) => (
            <div key={l.id} className="flex items-center justify-between text-xs py-1.5">
              <div>
                <div className="font-medium">
                  {l.bank} · {l.name}
                </div>
                <div className="text-muted-foreground">{l.apr}% APR</div>
              </div>
              <div className="font-semibold text-destructive">{currency(l.balance)}</div>
            </div>
          ))}
          <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground">
            Total debt:{" "}
            <span className="font-semibold text-foreground">
              {currency(analytics.totalDebt, { compact: true })}
            </span>
          </div>
        </MiniCard>
        <MiniCard title="Investments" icon={<TrendingUp className="size-4" />} link="/accounts">
          {invest.map((i) => (
            <div key={i.id} className="flex items-center justify-between text-xs py-1.5">
              <div>
                <div className="font-medium">{i.bank}</div>
                <div className="text-muted-foreground">{i.name}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-primary">
                  {currency(i.balance, { compact: true })}
                </div>
                <div className="text-[10px] text-success">+2.4% MTD</div>
              </div>
            </div>
          ))}
          <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground">
            Total invested:{" "}
            <span className="font-semibold text-foreground">
              {currency(analytics.totalInvestments, { compact: true })}
            </span>
          </div>
        </MiniCard>
      </div>

      {/* Row: recent tx + upcoming bills + goals */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold font-display">Recent transactions</h2>
            <Link to="/transactions" className="text-xs text-primary hover:underline">
              See all →
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recentTx.map((t) => (
              <div key={t.id} className="py-2.5 flex items-center gap-3">
                <div
                  className="size-9 rounded-lg grid place-items-center text-xs font-bold"
                  style={{
                    background: `${categoryColor(t.category)}20`,
                    color: categoryColor(t.category),
                  }}
                >
                  {t.merchant.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{t.merchant}</div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {t.category} · {new Date(t.date).toLocaleDateString()}
                  </div>
                </div>
                <div
                  className={
                    "text-sm font-semibold tabular-nums " + (t.amount > 0 ? "text-success" : "")
                  }
                >
                  {t.amount > 0 ? (
                    <ArrowUpRight className="inline size-3" />
                  ) : (
                    <ArrowDownRight className="inline size-3" />
                  )}
                  {currency(t.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-card border border-border rounded-xl shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold font-display flex items-center gap-2">
                <Calendar className="size-4 text-primary" /> Upcoming bills
              </h2>
            </div>
            <div className="space-y-2">
              {upcoming.map((b) => (
                <div key={b.id} className="flex items-center justify-between text-xs">
                  <div>
                    <div className="font-medium">{b.name}</div>
                    <div className="text-muted-foreground">
                      {new Date(b.dueDate).toLocaleDateString()}
                      {b.autopay && " · auto"}
                    </div>
                  </div>
                  <div className="font-semibold tabular-nums">{currency(b.amount)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 bg-card border border-border rounded-xl shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold font-display flex items-center gap-2">
                <Sparkles className="size-4 text-accent" /> Savings goals
              </h2>
              <Link to="/goals" className="text-xs text-primary hover:underline">
                Open →
              </Link>
            </div>
            <div className="space-y-3">
              {GOALS.slice(0, 3).map((g) => {
                const pct = Math.round((g.saved / g.target) * 100);
                return (
                  <div key={g.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div className="font-medium">
                        {g.emoji} {g.name}
                      </div>
                      <div className="text-muted-foreground tabular-nums">{pct}%</div>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full gradient-primary" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* AI insight banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 via-accent/5 to-transparent border border-primary/20">
        <div className="flex items-start gap-4">
          <div className="size-10 rounded-xl gradient-primary grid place-items-center shrink-0">
            <Sparkles className="size-5 text-primary-foreground" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">
              AI Insight
            </p>
            <p className="text-sm">
              You spend approximately{" "}
              <span className="font-bold">
                {currency(cats.find((c) => c.category === "dining")?.amount ?? 380)}
              </span>{" "}
              per month on dining. Cooking at home 2 extra days each week could save around{" "}
              <span className="font-bold text-primary">$80/mo</span>.
            </p>
            <div className="mt-3 flex gap-2">
              <Link
                to="/assistant"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90"
              >
                Ask the assistant
              </Link>
              <Link
                to="/recommendations"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-semibold hover:bg-muted"
              >
                See recommendations
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "success" | "warn" | "danger";
}) {
  const c =
    tone === "success"
      ? "text-success"
      : tone === "warn"
        ? "text-accent-foreground"
        : "text-destructive";
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={"font-semibold " + c}>{value}</span>
    </div>
  );
}

function MiniCard({
  title,
  icon,
  link,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  link: string;
  children: React.ReactNode;
}) {
  return (
    <div className="p-5 bg-card border border-border rounded-xl shadow-card">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-bold font-display">
          {icon}
          {title}
        </div>
        <Link to={link} className="text-xs text-primary hover:underline">
          Open
        </Link>
      </div>
      <div>{children}</div>
    </div>
  );
}
