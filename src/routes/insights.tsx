import { createFileRoute } from "@tanstack/react-router";
import { anomalies, subscriptions, spendByCategory, weekendVsWeekday, currency, categoryColor } from "@/lib/finos-data";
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

function Insights() {
  const anom = anomalies();
  const subs = subscriptions();
  const cats = spendByCategory();
  const ww = weekendVsWeekday();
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
          {anom.map(a => (
            <div key={a.id} className="p-4 bg-card border border-border rounded-xl">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold">{a.merchant}</p>
                    <RiskBadge risk={a.risk} />
                  </div>
                  <p className="text-xs text-muted-foreground capitalize">{a.category} · {new Date(a.date).toLocaleString()}</p>
                  <ul className="mt-2 space-y-1">
                    {a.reasons.map((r, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        <span className="mt-1 size-1 rounded-full bg-muted-foreground shrink-0" /> {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-destructive tabular-nums">{currency(a.amount, { sign: true })}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold font-display mb-3 flex items-center gap-2"><Repeat className="size-5 text-primary" /> Detected subscriptions</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {subs.map(s => (
            <div key={s.merchant} className="p-4 bg-card border border-border rounded-xl flex items-center gap-3">
              <div className="size-10 rounded-lg grid place-items-center text-xs font-bold" style={{ background: `${categoryColor(s.category)}20`, color: categoryColor(s.category) }}>{s.merchant.slice(0, 2).toUpperCase()}</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{s.merchant}</p>
                <p className="text-xs text-muted-foreground">{currency(s.amount)}/mo · {currency(s.amount * 12)}/yr</p>
              </div>
              {s.risk > 40 && <RiskBadge risk={s.risk} />}
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <div className="flex items-start gap-4">
          <Sparkles className="size-6 text-primary shrink-0" />
          <div>
            <p className="text-xs uppercase tracking-widest text-primary font-semibold">Weekend vs weekday</p>
            <p className="mt-2 text-sm">You spend <span className="font-bold">{currency(ww.weekend)}</span> on weekends vs <span className="font-bold">{currency(ww.weekday)}</span> on weekdays. That's <span className="font-bold">{Math.round((ww.weekend / (ww.weekend + ww.weekday)) * 100)}%</span> of your spend on just 2 days. Setting a weekend spending cap could add ~${Math.round(ww.weekend * 0.15)} to savings each month.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InsightCard({ icon, tone, title, body }: { icon: React.ReactNode; tone: "danger" | "warn" | "success"; title: string; body: string }) {
  const bg = tone === "danger" ? "from-destructive/15 to-transparent border-destructive/30" : tone === "warn" ? "from-accent/15 to-transparent border-accent/30" : "from-success/15 to-transparent border-success/30";
  const c = tone === "danger" ? "text-destructive" : tone === "warn" ? "text-accent-foreground" : "text-success";
  return (
    <div className={"p-5 rounded-xl bg-gradient-to-br border " + bg}>
      <div className={"size-10 rounded-lg bg-background/60 grid place-items-center mb-3 " + c}>{icon}</div>
      <p className="font-bold font-display">{title}</p>
      <p className="text-xs text-muted-foreground mt-1">{body}</p>
    </div>
  );
}
