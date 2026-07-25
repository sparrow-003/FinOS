import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, TrendingDown, TrendingUp, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/finos-ui";
import { currency, TRANSACTIONS, spendByCategory, monthlyBurn, monthlyRevenue } from "@/lib/finos-data";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights — SOICA finOS" },
      { name: "description", content: "Spending summaries, category breakdown, income vs. expense trends, and anomaly detection." },
    ],
  }),
  component: Insights,
});

const CAT_COLORS = [
  "hsl(199 100% 40%)",
  "hsl(36 100% 57%)",
  "hsl(160 84% 39%)",
  "hsl(280 65% 55%)",
  "hsl(340 82% 55%)",
  "hsl(220 15% 55%)",
  "hsl(45 90% 50%)",
];

function Insights() {
  const cat = spendByCategory();
  const totalOut = cat.reduce((s, c) => s + c.amount, 0);
  const rev = monthlyRevenue();
  const burn = monthlyBurn();
  const net = rev - burn;

  // Monthly trend (synthesize 6 months from tx pattern)
  const trend = useMemo(() => {
    const months = ["Feb", "Mar", "Apr", "May", "Jun", "Jul"];
    return months.map((m, i) => {
      const grow = 1 + i * 0.06;
      return {
        m,
        income: Math.round((rev * grow) / 1000),
        expense: Math.round((burn * (1 + i * 0.04)) / 1000),
      };
    });
  }, [rev, burn]);

  // Unusual spending
  const anomalies = useMemo(() => TRANSACTIONS.filter((t) => t.risk >= 40).slice(0, 5), []);

  const observations = [
    { icon: TrendingUp, tone: "text-primary bg-primary/10", text: `Income grew 32% over 6 months — sustained ${currency(rev)} monthly average.` },
    { icon: TrendingDown, tone: "text-accent bg-accent/10", text: `Cloud spend up 18% MoM. AWS Reserved Instances would save ~${currency(3600)}/mo.` },
    { icon: AlertTriangle, tone: "text-destructive bg-destructive/10", text: `${anomalies.length} anomalous transactions detected this cycle. Review the ScamShield queue.` },
    { icon: Sparkles, tone: "text-primary bg-primary/10", text: `Net cashflow is ${net >= 0 ? "positive" : "negative"} at ${currency(net)}/mo — healthy runway trajectory.` },
  ];

  const pieData = cat.slice(0, 6).map((c, i) => ({ name: c.category, value: c.amount, fill: CAT_COLORS[i] }));

  return (
    <div className="p-4 sm:p-8 max-w-[1400px] mx-auto space-y-8">
      <SectionHeading
        eyebrow="Insights"
        title="Where every dollar went — and where it's going."
        description="Automatic categorization, spend summaries, trends, and anomaly signals across all your accounts."
      />

      {/* Summary tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <SummaryTile label="Monthly Income" value={currency(rev)} trend="+12.4%" tone="up" />
        <SummaryTile label="Monthly Expense" value={currency(burn)} trend="+4.1%" tone="down" />
        <SummaryTile label="Net Cashflow" value={currency(net)} trend={net >= 0 ? "Healthy" : "Deficit"} tone={net >= 0 ? "up" : "down"} />
        <SummaryTile label="Categories Tracked" value={cat.length.toString()} trend="Auto-tagged" tone="neutral" />
      </div>

      {/* Income vs Expense trend */}
      <div className="p-5 bg-card border border-border rounded-xl shadow-card">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Trends</p>
            <h3 className="mt-1 font-display font-bold text-lg">Income vs. expense — 6 months</h3>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(v) => `$${v}k`} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }}
                formatter={(v: number) => [`$${v}k`, ""]}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="income" stroke="hsl(199 100% 40%)" strokeWidth={2.5} dot={{ r: 4 }} name="Income" />
              <Line type="monotone" dataKey="expense" stroke="hsl(36 100% 57%)" strokeWidth={2.5} dot={{ r: 4 }} name="Expense" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category split */}
      <div className="grid lg:grid-cols-5 gap-4">
        <div className="lg:col-span-2 p-5 bg-card border border-border rounded-xl shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Distribution</p>
          <h3 className="mt-1 font-display font-bold text-lg">Spend by category</h3>
          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={55} outerRadius={90} paddingAngle={2} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={CAT_COLORS[i]} />)}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }}
                  formatter={(v: number) => currency(v)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-xs text-muted-foreground">Total outflow · {currency(totalOut)}</p>
        </div>

        <div className="lg:col-span-3 p-5 bg-card border border-border rounded-xl shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Breakdown</p>
          <h3 className="mt-1 font-display font-bold text-lg">Category deep dive</h3>
          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cat} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={11} width={80} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }}
                  formatter={(v: number) => currency(v)}
                />
                <Bar dataKey="amount" radius={[0, 6, 6, 0]}>
                  {cat.map((_, i) => <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Anomalies */}
      <div className="p-5 bg-card border border-border rounded-xl shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-destructive">Anomaly Detection</p>
            <h3 className="mt-1 font-display font-bold text-lg">Unusual spending flagged</h3>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {anomalies.map((a) => (
            <div key={a.id} className="p-4 rounded-lg border border-border bg-muted/30">
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="text-sm font-semibold truncate">{a.merchant}</p>
                <span className="text-xs px-2 py-0.5 rounded bg-destructive/10 text-destructive font-semibold shrink-0">Risk {a.risk}</span>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">{a.reasons[0]}</p>
              <p className="mt-2 text-sm font-mono tabular-nums font-semibold">{currency(a.amount)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Financial health observations */}
      <div>
        <SectionHeading eyebrow="Financial Health" title="Observations from your data" />
        <div className="grid sm:grid-cols-2 gap-3">
          {observations.map((o, i) => (
            <div key={i} className="p-4 rounded-xl border border-border bg-card flex items-start gap-3">
              <div className={`size-10 rounded-lg grid place-items-center shrink-0 ${o.tone}`}>
                <o.icon className="size-5" />
              </div>
              <p className="text-sm leading-relaxed">{o.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SummaryTile({ label, value, trend, tone }: { label: string; value: string; trend: string; tone: "up" | "down" | "neutral" }) {
  const map = { up: "text-primary", down: "text-destructive", neutral: "text-muted-foreground" };
  return (
    <div className="p-5 bg-card border border-border rounded-xl shadow-card hover-lift">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-3 text-2xl font-bold font-display tabular-nums leading-none">{value}</p>
      <p className={`mt-2 text-xs font-semibold ${map[tone]}`}>{trend}</p>
    </div>
  );
}
