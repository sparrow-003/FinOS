import { createFileRoute } from "@tanstack/react-router";
import { healthScore, savingsRate, totalDebt, monthlyIncome, monthlyExpenses, ACCOUNTS, currency } from "@/lib/finos-data";
import { SectionHeading } from "@/components/finos-ui";
import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";

export const Route = createFileRoute("/health")({
  head: () => ({ meta: [
    { title: "Financial Health · SOICA finOS" },
    { name: "description", content: "Your 0–100 financial wellness score with AI suggestions." },
    { property: "og:title", content: "Financial Health · SOICA finOS" },
    { property: "og:description", content: "Track and improve savings rate, debt ratio, emergency fund." },
  ]}),
  component: Health,
});

function Metric({ label, value, target, ok, ideal }: { label: string; value: string; target: string; ok: "good" | "fair" | "poor"; ideal: string }) {
  const Icon = ok === "good" ? CheckCircle2 : ok === "fair" ? AlertCircle : XCircle;
  const color = ok === "good" ? "text-success" : ok === "fair" ? "text-accent-foreground" : "text-destructive";
  return (
    <div className="p-5 bg-card border border-border rounded-xl">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</p>
        <Icon className={"size-5 " + color} />
      </div>
      <p className="text-2xl font-bold font-display tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">Target: <span className="font-semibold text-foreground">{target}</span></p>
      <p className="mt-2 text-xs text-muted-foreground">{ideal}</p>
    </div>
  );
}

function Health() {
  const score = healthScore();
  const sr = savingsRate();
  const debtRatio = Math.round((totalDebt() / (monthlyIncome() * 12)) * 100);
  const emergencyMonths = Math.round((ACCOUNTS.find(a => a.id === "sav-01")!.balance / monthlyExpenses()) * 10) / 10;

  const tier =
    score >= 80 ? { label: "Excellent", color: "text-success" } :
    score >= 60 ? { label: "Good", color: "text-primary" } :
    score >= 40 ? { label: "Fair", color: "text-accent-foreground" } :
                  { label: "Needs work", color: "text-destructive" };

  const tips = [
    { h: "Cancel duplicate Netflix subscription", body: "Save $23/mo — same content, no benefit.", saved: 23 },
    { h: "Refinance auto loan", body: "SoFi has 6.9% APR; you'd qualify for 5.4% today.", saved: 42 },
    { h: "Move idle cash to high-yield savings", body: "Your Chase Checking has $8.4k earning 0.01%. Move $5k to Marcus at 4.5%.", saved: 18 },
    { h: "Set up round-up transfers", body: "Averages $22/mo into your Emergency Fund with zero effort.", saved: 22 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Analytics" title="Financial Health Score" description="A 0–100 score across savings rate, debt, emergency fund, and behavior." />

      <div className="p-8 rounded-2xl bg-gradient-to-br from-primary/10 via-accent/5 to-transparent border border-primary/20 grid md:grid-cols-[auto_1fr] items-center gap-8">
        <div className="relative grid place-items-center">
          <svg viewBox="0 0 160 160" className="size-52 -rotate-90">
            <circle cx="80" cy="80" r="70" stroke="hsl(var(--muted))" strokeWidth="12" fill="none" />
            <circle cx="80" cy="80" r="70" stroke="hsl(var(--primary))" strokeWidth="12" fill="none" strokeLinecap="round"
              strokeDasharray={`${(score / 100) * 439.8} 439.8`} className="transition-all duration-1000" />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <div className="text-5xl font-bold font-display tabular-nums">{score}</div>
              <div className={"text-sm font-bold " + tier.color}>{tier.label}</div>
            </div>
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">What this means</p>
          <p className="text-lg font-medium leading-relaxed">You're in <span className={tier.color + " font-bold"}>{tier.label.toLowerCase()}</span> financial shape. Your savings rate is strong and emergency fund is nearly full. Focus next on reducing your credit card balance to lift your score above 80.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric label="Savings Rate" value={`${sr}%`} target="≥ 20%" ok={sr >= 20 ? "good" : sr >= 10 ? "fair" : "poor"} ideal="You save this fraction of income each month." />
        <Metric label="Debt-to-income" value={`${debtRatio}%`} target="≤ 35%" ok={debtRatio <= 35 ? "good" : debtRatio <= 50 ? "fair" : "poor"} ideal="Total debt as a share of annual income." />
        <Metric label="Emergency Fund" value={`${emergencyMonths} mo`} target="≥ 3 mo" ok={emergencyMonths >= 3 ? "good" : emergencyMonths >= 1 ? "fair" : "poor"} ideal="Months your savings would cover expenses." />
        <Metric label="Budget Adherence" value="87%" target="≥ 90%" ok="fair" ideal="How often you stay within category budgets." />
      </div>

      <div>
        <h2 className="text-lg font-bold font-display mb-4">AI improvement plan</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {tips.map((t, i) => (
            <div key={i} className="p-5 bg-card border border-border rounded-xl shadow-card">
              <div className="flex items-start justify-between gap-3 mb-2">
                <p className="font-semibold">{t.h}</p>
                <div className="text-right">
                  <p className="text-[10px] uppercase text-muted-foreground">Est. savings</p>
                  <p className="text-lg font-bold text-success">${t.saved}/mo</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{t.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
