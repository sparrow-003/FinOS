import { createFileRoute } from "@tanstack/react-router";
import { flaggedTransactions, currency, categoryColor } from "@/lib/finos-data";
import { SectionHeading, RiskBadge, StatCard } from "@/components/finos-ui";
import { Shield, AlertTriangle, CheckCircle2, Eye } from "lucide-react";

export const Route = createFileRoute("/fraud")({
  head: () => ({ meta: [
    { title: "Fraud Detection · SOICA finOS" },
    { name: "description", content: "AI-powered fraud detection & anomaly monitoring." },
    { property: "og:title", content: "Fraud Detection · SOICA finOS" },
    { property: "og:description", content: "Real-time scam & fraud shield across every account." },
  ]}),
  component: FraudPage,
});

function FraudPage() {
  const flagged = flaggedTransactions();
  const high = flagged.filter(t => t.risk >= 70);
  const med = flagged.filter(t => t.risk >= 40 && t.risk < 70);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Security" title="Fraud Detection" description="Real-time monitoring. Every risky transaction gets a plain-English reason." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Shield status" value="Active" tone="success" icon={<Shield className="size-5" />} sub="24/7 AI monitoring" />
        <StatCard label="High-risk today" value={String(high.length)} tone="accent" icon={<AlertTriangle className="size-5" />} />
        <StatCard label="Under review" value={String(med.length)} tone="muted" icon={<Eye className="size-5" />} />
        <StatCard label="Verified 30d" value="847" tone="primary" icon={<CheckCircle2 className="size-5" />} />
      </div>

      <div>
        <h2 className="text-lg font-bold font-display mb-3">Flagged transactions</h2>
        <div className="space-y-2">
          {flagged.map(t => (
            <div key={t.id} className={"p-5 rounded-xl border " + (t.risk >= 70 ? "border-destructive/40 bg-destructive/5" : "border-border bg-card")}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="size-10 rounded-lg grid place-items-center text-xs font-bold shrink-0" style={{ background: `${categoryColor(t.category)}20`, color: categoryColor(t.category) }}>
                    {t.merchant.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold">{t.merchant}</p>
                      <RiskBadge risk={t.risk} />
                      {t.isNewPayee && <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-accent/20 text-accent-foreground">NEW PAYEE</span>}
                    </div>
                    <p className="text-xs text-muted-foreground capitalize">{t.category} · {new Date(t.date).toLocaleString()}</p>
                    <ul className="mt-2 space-y-1">
                      {t.reasons.map((r, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                          <span className="mt-1 size-1 rounded-full bg-destructive shrink-0" /> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className={"font-bold text-lg tabular-nums " + (t.amount < 0 ? "text-destructive" : "text-success")}>{currency(t.amount, { sign: true })}</p>
                  {t.risk >= 70 && (
                    <div className="mt-2 flex flex-col gap-1">
                      <button className="h-8 px-3 rounded-lg bg-destructive text-destructive-foreground text-xs font-semibold">Block</button>
                      <button className="h-8 px-3 rounded-lg border border-border text-xs font-semibold hover:bg-muted">Approve</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <div className="flex items-start gap-4">
          <Shield className="size-6 text-primary shrink-0" />
          <div>
            <p className="text-xs uppercase tracking-widest text-primary font-semibold">Shield policies active</p>
            <ul className="mt-2 text-sm space-y-1">
              <li>• Block any transaction from a new payee greater than $500 until you approve</li>
              <li>• Flag duplicate charges from the same merchant within 5 minutes</li>
              <li>• Require 2FA for wire transfers or crypto payments</li>
              <li>• Alert on login from a new device or unusual location</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
