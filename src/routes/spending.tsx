import { createFileRoute } from "@tanstack/react-router";
import { spendByCategory, spendByMerchant, dailySpending, weekendVsWeekday, currency, categoryColor } from "@/lib/finos-data";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import { TrendingUp, Calendar, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/spending")({
  head: () => ({ meta: [
    { title: "Spending Analysis · SOICA finOS" },
    { name: "description", content: "Deep AI analysis of where your money goes." },
    { property: "og:title", content: "Spending Analysis · SOICA finOS" },
    { property: "og:description", content: "Category, merchant, weekday vs weekend — full spending breakdown." },
  ]}),
  component: Spending,
});

function Spending() {
  const cats = spendByCategory();
  const merchants = spendByMerchant().slice(0, 8);
  const daily = dailySpending().slice(-14);
  const ww = weekendVsWeekday();
  const total = cats.reduce((s, c) => s + c.amount, 0);
  const avg = Math.round(total / 30);
  const top = cats[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Analytics" title="Spending analysis" description="How you spend — analyzed daily, by merchant, by category." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Monthly Spend" value={currency(total, { compact: true })} tone="primary" icon={<ShoppingBag className="size-5" />} />
        <StatCard label="Daily Average" value={currency(avg)} tone="accent" icon={<Calendar className="size-5" />} />
        <StatCard label="Top Category" value={top?.category ?? "—"} sub={currency(top?.amount ?? 0)} tone="success" />
        <StatCard label="Weekend Share" value={`${Math.round((ww.weekend / (ww.weekend + ww.weekday)) * 100)}%`} sub={currency(ww.weekend, { compact: true })} tone="muted" icon={<TrendingUp className="size-5" />} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <h2 className="font-bold font-display mb-4">Category share</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={cats.map(c => ({ name: c.category, value: c.amount, fill: categoryColor(c.category) }))} innerRadius={50} outerRadius={110} paddingAngle={2} dataKey="value">
                  {cats.map((c, i) => <Cell key={i} fill={categoryColor(c.category)} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: any) => currency(v as number)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <h2 className="font-bold font-display mb-4">Daily spending (last 14 days)</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={n => `$${n}`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: any) => currency(v as number)} />
                <Line type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="p-6 bg-card border border-border rounded-xl shadow-card">
        <h2 className="font-bold font-display mb-4">Top merchants</h2>
        <div className="space-y-2">
          {merchants.map(m => {
            const pct = Math.round((m.amount / merchants[0].amount) * 100);
            return (
              <div key={m.merchant}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="font-medium">{m.merchant}</span>
                  <span className="font-semibold tabular-nums">{currency(m.amount)}</span>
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
  );
}
