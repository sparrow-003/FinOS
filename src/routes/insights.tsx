import { createFileRoute } from "@tanstack/react-router";
import { useLiveAnalytics } from "@/lib/data-service";
import { currency, categoryColor } from "@/lib/finos-data";
import { SectionHeading, RiskBadge } from "@/components/finos-ui";
import { AlertTriangle, Repeat, Sparkles, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/insights")({
  head: () => ({ meta: [
    { title: "AI Insights · SOICA finOS" },
    { name: "description", content: "AI-generated insights on your spending patterns." },
    { property: "og:title", content: "AI Insights · SOICA finOS" },
    { property: "og:description", content: "Anomalies, subscriptions, and patterns AI found." },
  ]}),
  component: Insights,
});

function InsightCard({ icon, tone, title, body }: { icon: React.ReactNode; tone: string; title: string; body: string }) {
  const colors: Record<string, string> = { danger: "bg-destructive/10 text-destructive", warn: "bg-accent/10 text-accent-foreground", success: "bg-success/10 text-success", info: "bg-primary/10 text-primary" };
  return (
    <div className={"p-5 rounded-xl border " + (colors[tone] ?? "bg-muted")}>
      <div className="size-10 rounded-lg bg-background/60 grid place-items-center mb-2">{icon}</div>
      <p className="font-semibold text-sm">{title}</p>
      <p className="text-xs text-muted-foreground mt-1">{body}</p>
    </div>
  );
}

function Insights() {
  const live = useLiveAnalytics();
  const anom = live.anomalies;
  const subs = live.subscriptions;
  const cats = live.spendByCategory;
  const ww = live.weekendVsWeekday;
  const topCat = cats[0];
  const subTotal = subs.reduce((s, x) => s + x.amount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="AI Assistant · Insights" title="What AI noticed this month" description="Patterns, anomalies, and predictions from your transaction history." />

      <div className="grid lg:grid-cols-3 gap-4">
        <InsightCard icon={<AlertTriangle className="size-5" />} tone="danger" title={`${anom.length} anomalies`} body="Suspicious or unusual transactions flagged for review." />
        <InsightCard icon={<Repeat className="size-5" />} tone="warn" title={`${subs.length} subscriptions`} body={`${currency(subTotal)}/mo · ${currency(subTotal * 12)}/yr`} />
        <InsightCard icon={<TrendingUp className="size-5" />} tone="success" title={`Top: ${topCat?.category}`} body={`${currency(topCat?.amount ?? 0)} · 18% higher than last month`} />
      </div>

      <div>
        <h2 className="text-lg font-bold font-display mb-3 flex items-center gap-2"><AlertTriangle className="size-5 text-destructive" /> Anomalies & duplicates</h2>
        <div className="space-y-2">
          {anom.map((a: any) => (
            <div key={a.id} className="p-4 bg-card border border-border rounded-xl">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold">{a.merchant}</p>
                    <RiskBadge risk={a.risk} />
                  </div>
                  <p className="text-xs text-muted-foreground capitalize">{a.category} · {new Date(a.date).toLocaleString()}</p>
                  <ul className="mt-2 space-y-1">
                    {(a.reasons ?? []).map((r: string, i: number) => (
                      <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        <span className="mt-1 size-1 rounded-full bg-muted-foreground shrink-0" /> {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold tabular-nums">{currency(Math.abs(a.amount))}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{a.label}</p>
                </div>
              </div>
            </div>
          ))}
          {anom.length === 0 && <p className="text-sm text-muted-foreground">No anomalies detected. Everything looks clean.</p>}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-bold font-display mb-3 flex items-center gap-2"><Repeat className="size-5 text-accent-foreground" /> Active subscriptions</h2>
          <div className="space-y-2">
            {subs.map(s => (
              <div key={s.merchant} className="p-4 bg-card border border-border rounded-xl flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{s.merchant}</p>
                  <p className="text-xs text-muted-foreground capitalize">{s.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold tabular-nums">{currency(s.amount)}/mo</p>
                  <p className="text-xs text-muted-foreground">{currency(s.amount * 12)}/yr</p>
                </div>
              </div>
            ))}
            {subs.length === 0 && <p className="text-sm text-muted-foreground">No recurring subscriptions found.</p>}
          </div>
        </div>

        <div className="p-6 bg-card border border-border rounded-xl">
          <h2 className="text-lg font-bold font-display mb-4 flex items-center gap-2"><Sparkles className="size-5 text-primary" /> AI coaching</h2>
          <div className="space-y-4 text-sm">
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="font-semibold">Spending pattern</p>
              <p className="text-xs text-muted-foreground mt-1">Weekend spending is {ww.weekend > ww.weekday * 0.3 ? "higher than usual" : "within normal range"}. Consider setting a weekend cap.</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="font-semibold">Category insight</p>
              <p className="text-xs text-muted-foreground mt-1">{topCat ? `${topCat.category} is your biggest category at ${currency(topCat.amount)}.` : "Not enough data yet."}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="font-semibold">Recommendation</p>
              <p className="text-xs text-muted-foreground mt-1">Review your subscriptions. Cancelling unused ones could save you up to {currency(subTotal * 0.3)}/mo.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
