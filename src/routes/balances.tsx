import { createFileRoute } from "@tanstack/react-router";
import { currency } from "@/lib/finos-data";
import { useAccounts, useAccountAnalytics } from "@/lib/data-service";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Wallet, CreditCard, TrendingUp, Scale, Loader2 } from "lucide-react";

export const Route = createFileRoute("/balances")({
  head: () => ({
    meta: [
      { title: "Balances · SOICA finOS" },
      { name: "description", content: "Live balances across every linked account." },
      { property: "og:title", content: "Balances · SOICA finOS" },
      { property: "og:description", content: "Assets, liabilities, and net worth in real time." },
    ],
  }),
  component: BalancesPage,
});

function BalancesPage() {
  const { data: accounts = [] } = useAccounts();
  const analytics = useAccountAnalytics();
  const data = accounts.map((a) => ({
    name: a.bank + " · " + a.name,
    value: Math.abs(a.balance),
    color: a.color,
    negative: a.balance < 0,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading
        eyebrow="Balances"
        title="Real-time balances"
        description="Assets, liabilities and net worth updated every minute."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Net Worth"
          tone="primary"
          icon={<Scale className="size-5" />}
          value={currency(analytics.netWorth, { compact: true })}
        />
        <StatCard
          label="Liquid Cash"
          tone="success"
          icon={<Wallet className="size-5" />}
          value={currency(analytics.totalLiquidity, { compact: true })}
        />
        <StatCard
          label="Investments"
          tone="accent"
          icon={<TrendingUp className="size-5" />}
          value={currency(analytics.totalInvestments, { compact: true })}
        />
        <StatCard
          label="Total Debt"
          tone="muted"
          icon={<CreditCard className="size-5" />}
          value={currency(analytics.totalDebt, { compact: true })}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <h2 className="text-lg font-bold font-display mb-4">Balance distribution</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={data}
                  innerRadius={60}
                  outerRadius={110}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map((d, i) => (
                    <Cell key={i} fill={d.color} opacity={d.negative ? 0.5 : 1} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: any) => currency(v as number)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <h2 className="text-lg font-bold font-display mb-4">All account balances</h2>
          <div className="space-y-2">
            {accounts.length === 0 ? (
              <div className="py-8 grid place-items-center text-muted-foreground">
                <Loader2 className="size-5 animate-spin mb-2" />
                <span className="text-xs">Loading…</span>
              </div>
            ) : (
              accounts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50"
                >
                  <div className="size-2.5 rounded-full shrink-0" style={{ background: a.color }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {a.bank} · {a.name}
                    </div>
                    <div className="text-xs text-muted-foreground capitalize">
                      {a.type} · •••• {a.last4}
                    </div>
                  </div>
                  <div
                    className={
                      "font-bold tabular-nums " + (a.balance < 0 ? "text-destructive" : "")
                    }
                  >
                    {currency(a.balance)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
