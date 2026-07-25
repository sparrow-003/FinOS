import { createFileRoute } from "@tanstack/react-router";
import { spendByCategory, currency, categoryColor, TRANSACTIONS } from "@/lib/finos-data";
import { SectionHeading } from "@/components/finos-ui";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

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
  const cats = spendByCategory();
  const total = cats.reduce((s, c) => s + c.amount, 0);
  const data = cats.map(c => ({ name: c.category, value: c.amount, fill: categoryColor(c.category) }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Transactions · Categories" title="Category breakdown" description={`AI has classified ${TRANSACTIONS.length} transactions. Every dollar assigned to a merchant category.`} />

      <div className="p-6 bg-card border border-border rounded-xl shadow-card">
        <h2 className="text-lg font-bold font-display mb-4">Spend by category</h2>
        <div className="h-80">
          <ResponsiveContainer>
            <BarChart data={data} layout="vertical" margin={{ left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={n => `$${(n/1000).toFixed(1)}k`} />
              <YAxis type="category" dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} width={100} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: any) => currency(v as number)} />
              <Bar dataKey="value" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cats.map(c => {
          const pct = Math.round((c.amount / total) * 100);
          const color = categoryColor(c.category);
          return (
            <div key={c.category} className="p-5 bg-card border border-border rounded-xl shadow-card">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-semibold capitalize">{c.category}</div>
                <div className="text-xs text-muted-foreground">{pct}%</div>
              </div>
              <div className="text-2xl font-bold font-display tabular-nums">{currency(c.amount)}</div>
              <div className="mt-3 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
