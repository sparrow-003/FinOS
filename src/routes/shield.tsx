import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Filter, Shield, X } from "lucide-react";
import { TRANSACTIONS, currency, riskLevel, type Transaction } from "@/lib/finos-data";
import { RiskBadge, SectionHeading, StatCard } from "@/components/finos-ui";

export const Route = createFileRoute("/shield")({
  component: ShieldPage,
  head: () => ({
    meta: [
      { title: "ScamShield · SOICA finOS" },
      { name: "description", content: "Pre-transaction fraud scoring with plain-language explanations." },
      { property: "og:title", content: "ScamShield · SOICA finOS" },
      { property: "og:description", content: "Every risky transaction, explained before money moves." },
    ],
  }),
});

type Filter = "all" | "high" | "medium" | "low";

function ShieldPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [decisions, setDecisions] = useState<Record<string, "approve" | "block">>({});

  const filtered = useMemo(() => {
    const rows = [...TRANSACTIONS].sort((a, b) => b.risk - a.risk);
    if (filter === "all") return rows;
    return rows.filter((t) => riskLevel(t.risk) === filter);
  }, [filter]);

  const counts = {
    high: TRANSACTIONS.filter((t) => t.risk >= 70).length,
    medium: TRANSACTIONS.filter((t) => t.risk >= 40 && t.risk < 70).length,
    approved: Object.values(decisions).filter((d) => d === "approve").length,
    blocked: Object.values(decisions).filter((d) => d === "block").length,
  };

  return (
    <div className="max-w-7xl mx-auto px-8 py-10">
      <SectionHeading
        eyebrow="ScamShield"
        title="Pre-transaction fraud shield."
        description="Every transfer scored before money moves, with plain-language explanations you can act on."
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="High Risk" tone="primary" value={counts.high} sub="Requires review"
          icon={<AlertTriangle className="size-4 text-destructive" />} />
        <StatCard label="Medium Risk" tone="accent" value={counts.medium} sub="Anomalous patterns"
          icon={<Shield className="size-4" />} />
        <StatCard label="Approved" tone="success" value={counts.approved} sub="Cleared for release"
          icon={<CheckCircle2 className="size-4 text-success" />} />
        <StatCard label="Blocked" tone="muted" value={counts.blocked} sub="Held for investigation"
          icon={<X className="size-4" />} />
      </div>

      <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
        <div className="p-6 pb-4 flex items-center gap-3 flex-wrap">
          <Filter className="size-4 text-muted-foreground" />
          {(["all", "high", "medium", "low"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={
                "px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-widest transition-all " +
                (filter === f
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "bg-muted text-muted-foreground hover:bg-muted/70")
              }
            >
              {f}
            </button>
          ))}
          <span className="ml-auto text-xs text-muted-foreground">{filtered.length} results</span>
        </div>

        <div className="divide-y divide-border">
          {filtered.map((t) => {
            const decision = decisions[t.id];
            return (
              <button
                key={t.id}
                onClick={() => setSelected(t)}
                className="w-full text-left px-6 py-3.5 flex items-center gap-4 hover:bg-muted/40 transition-colors"
              >
                <div className="size-2 rounded-full shrink-0" style={{
                  background:
                    t.risk >= 70 ? "hsl(0 72% 51%)" :
                    t.risk >= 40 ? "hsl(36 100% 57%)" :
                    t.risk >= 20 ? "hsl(199 100% 40%)" : "hsl(160 84% 39%)",
                }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{t.merchant}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {new Date(t.date).toLocaleDateString()} · {t.category}
                  </p>
                </div>
                <div className="text-xs font-mono text-muted-foreground w-16 text-right">
                  <span className="font-bold text-foreground">{t.risk}</span>/100
                </div>
                <p className="text-sm font-semibold tabular-nums font-mono w-32 text-right">
                  {currency(t.amount, { sign: true })}
                </p>
                <div className="w-24 flex justify-end">
                  {decision === "approve" && <span className="text-[10px] font-bold uppercase text-success">✓ Approved</span>}
                  {decision === "block" && <span className="text-[10px] font-bold uppercase text-destructive">✕ Blocked</span>}
                  {!decision && <RiskBadge risk={t.risk} />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end animate-fade-in" onClick={() => setSelected(null)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-md h-full bg-card border-l border-border shadow-elevated overflow-y-auto animate-slide-in-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-border flex items-start justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Transaction</p>
                <h2 className="text-xl font-bold font-display mt-1">{selected.merchant}</h2>
                <p className="text-xs text-muted-foreground mt-1">{new Date(selected.date).toLocaleString()}</p>
              </div>
              <button onClick={() => setSelected(null)} className="size-8 rounded-lg hover:bg-muted grid place-items-center">
                <X className="size-4" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold font-display tabular-nums font-mono">
                  {currency(selected.amount, { sign: true })}
                </span>
                <RiskBadge risk={selected.risk} />
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Risk Score</p>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${selected.risk}%`,
                      background:
                        selected.risk >= 70 ? "hsl(0 72% 51%)" :
                        selected.risk >= 40 ? "hsl(36 100% 57%)" : "hsl(160 84% 39%)",
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {selected.risk}/100 · {riskLevel(selected.risk)}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Why ScamShield flagged this</p>
                <ul className="space-y-2">
                  {selected.reasons.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="mt-1.5 size-1 rounded-full bg-primary shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => { setDecisions((d) => ({ ...d, [selected.id]: "approve" })); setSelected(null); }}
                  className="flex-1 py-2.5 rounded-lg bg-success text-white text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  Approve
                </button>
                <button
                  onClick={() => { setDecisions((d) => ({ ...d, [selected.id]: "block" })); setSelected(null); }}
                  className="flex-1 py-2.5 rounded-lg bg-destructive text-destructive-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  Block
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
