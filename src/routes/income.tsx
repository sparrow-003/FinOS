import { createFileRoute } from "@tanstack/react-router";
import { monthlyIncomeExpense, monthlyIncome, monthlyExpenses, monthlySavings, savingsRate, currency } from "@/lib/finos-data";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingUp, TrendingDown, PiggyBank, Percent } from "lucide-react";

export const Route = createFileRoute("/income")({
  head: () => ({ meta: [
    { title: "Income vs Expense · SOICA finOS" },
    { name: "description", content: "6-month income vs expense trend and savings rate." },
    { property: "og:title", content: "Income vs Expense · SOICA finOS" },
    { property: "og:description", content: "Track earnings, spend, and savings over time." },
  ]}),
  component: Income,
});

function Income() {
  const data = monthlyIncomeExpense();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Analytics" title="Income vs Expense" description="Six months of earnings, spend, and net savings — side by side." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Monthly Income" value={currency(monthlyIncome(), { compact: true })} tone="success" icon={<TrendingUp className="size-5" />} />
        <StatCard label="Monthly Expenses" value={currency(monthlyExpenses(), { compact: true })} tone="muted" icon={<TrendingDown className="size-5" />} />
        <StatCard label="Net Savings" value={currency(monthlySavings(), { compact: true })} tone="primary" icon={<PiggyBank className="size-5" />} />
        <StatCard label="Savings Rate" value={`${savingsRate()}%`} tone="accent" icon={<Percent className="size-5" />} bar={savingsRate() / 100} />
      </div>

      <div className="p-6 bg-card border border-border rounded-xl shadow-card">
        <h2 className="font-bold font-display mb-4">Trend</h2>
        <div className="h-80">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={n => `$${(n/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: any) => currency(v as number)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="income" fill="hsl(var(--success))" radius={[8, 8, 0, 0]} />
              <Bar dataKey="expense" fill="hsl(var(--destructive))" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <h2 className="font-bold font-display mb-3">Monthly breakdown</h2>
          <table className="w-full text-sm">
            <thead className="text-[10px] uppercase tracking-widest text-muted-foreground">
              <tr><th className="text-left py-2">Month</th><th className="text-right">Income</th><th className="text-right">Expense</th><th className="text-right">Net</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map(d => (
                <tr key={d.month}>
                  <td className="py-2 font-medium">{d.month}</td>
                  <td className="text-right text-success tabular-nums">{currency(d.income)}</td>
                  <td className="text-right text-destructive tabular-nums">{currency(d.expense)}</td>
                  <td className={"text-right font-bold tabular-nums " + (d.income - d.expense > 0 ? "text-success" : "text-destructive")}>{currency(d.income - d.expense)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
          <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">AI takeaway</p>
          <p className="text-sm">Your savings rate is <span className="font-bold">{savingsRate()}%</span>. Anything above 20% is healthy — you're on track. Automating an extra <span className="font-bold">${Math.round(monthlySavings() * 0.1)}/mo</span> into your Emergency Fund would keep you above 25% consistently.</p>
        </div>
      </div>
    </div>
  );
}
