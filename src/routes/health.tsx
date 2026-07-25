import { createFileRoute } from "@tanstack/react-router";
import { useLiveAnalytics, useAccounts } from "@/lib/data-service";
import { currency } from "@/lib/finos-data";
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
  const live = useLiveAnalytics();
  const { data: accounts = [] } = useAccounts();
  const score = live.healthScore;
  const sr = live.savingsRate;
  const debtRatio = Math.round((live.totalDebt / (live.monthlyIncome * 12)) * 100);
  const checking = accounts.filter((a) => a.type === "checking" || a.type === "savings");
  const emergencyMonths = Math.round((checking.reduce((s, a) => s + (a.balance ?? 0), 0) / live.monthlyExpenses) * 10) / 10;

  const tier =
    score >= 80 ? { label: "Excellent", color: "text-success" } :
    score >= 60 ? { label: "Good", color: "text-primary" } :
    score >= 40 ? { label: "Fair", color: "text-accent-foreground" } :
                  { label: "Needs work", color: "text-destructive" };

  const tips: { h: string; body: string; saved: number }[] = [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Analytics" title="Financial health" description={`Score: ${score}/100 · ${tier.label}`} />

      <div className="p-10 bg-card border border-border rounded-2xl text-center space-y-4">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Financial Health Score</p>
        <p className={"text-7xl font-bold font-display " + tier.color}>{score}</p>
        <p className={"text-lg font-semibold " + tier.color}>{tier.label}</p>
        <div className="max-w-md mx-auto h-3 bg-muted rounded-full overflow-hidden">
          <div className={"h-full rounded-full transition-all duration-1000 " + (score >= 60 ? "gradient-primary" : "bg-destructive")} style={{ width: `${score}%` }} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric label="Savings Rate" value={`${sr}%`} target="≥ 20%" ok={sr >= 20 ? "good" : sr >= 10 ? "fair" : "poor"} ideal="Aim to save at least 20% of monthly income. Auto-transfers help." />
        <Metric label="Debt-to-Income" value={`${debtRatio}%`} target="≤ 36%" ok={debtRatio <= 36 ? "good" : debtRatio <= 43 ? "fair" : "poor"} ideal="Keep total debt payments below 36% of gross monthly income." />
        <Metric label="Emergency Fund" value={`${emergencyMonths}x`} target="≥ 6 months" ok={emergencyMonths >= 6 ? "good" : emergencyMonths >= 3 ? "fair" : "poor"} ideal="Your emergency fund should cover 3–6 months of essential expenses." />
        <Metric label="Net Worth" value={currency(live.netWorth, { compact: true })} target="Positive & growing" ok={live.netWorth > 0 ? "good" : "poor"} ideal="Track net worth monthly. Aim for 10%+ annual growth." />
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <p className="text-xs uppercase tracking-widest text-primary font-semibold">AI coaching tips</p>
        <div className="mt-4 space-y-4">
          {tips.map((t, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="size-6 rounded-full gradient-primary text-primary-foreground text-xs font-bold grid place-items-center shrink-0 mt-0.5">{i + 1}</span>
              <div>
                <p className="text-sm font-semibold">{t.h}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{t.body}</p>
                <p className="text-xs text-success font-semibold mt-0.5">Could save ${t.saved}/mo</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
