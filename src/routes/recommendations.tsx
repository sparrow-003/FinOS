import { createFileRoute } from "@tanstack/react-router";
import { useAccounts, useLiveAnalytics } from "@/lib/data-service";
import { SectionHeading } from "@/components/finos-ui";
import { Sparkles, TrendingUp, PiggyBank, CreditCard, Repeat, Shield, Zap, Award, Loader2, Check, Clock } from "lucide-react";
import { toast } from "sonner";
import { currency } from "@/lib/finos-data";
import { usePrefs, setPref } from "@/lib/prefs";

export const Route = createFileRoute("/recommendations")({
  head: () => ({ meta: [
    { title: "Recommendations · SOICA finOS" },
    { name: "description", content: "Personalized AI recommendations for your money." },
  ]}),
  component: Recs,
});

const toneMap: Record<string, string> = {
  danger:  "text-destructive from-destructive/15",
  warn:    "text-accent-foreground from-accent/15",
  primary: "text-primary from-primary/15",
  success: "text-success from-success/15",
};

function Recs() {
  const { data: accounts = [] } = useAccounts();
  const live = useLiveAnalytics();
  const prefs = usePrefs();

  if (accounts.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SectionHeading eyebrow="AI Assistant · Recommendations" title="Personalized recommendations" description="AI-curated actions ranked by impact on your bottom line." />
        <div className="p-12 text-center text-muted-foreground">
          <Loader2 className="size-6 mx-auto mb-2 animate-spin" />
          <p className="text-sm">Loading your financial data...</p>
        </div>
      </div>
    );
  }

  const savingsRate = live.monthlyIncome > 0 ? live.monthlySavings / live.monthlyIncome : 0;
  const lowSavings = savingsRate < 0.1;

  // Stable ids so an Apply / Later decision survives a reload even though the
  // wording is generated from live figures.
  const recs: { id: string; icon: typeof Repeat; tone: string; title: string; save: string; saveAmount: number; body: string }[] = [];

  if (lowSavings && live.monthlySavings > 0) {
    const amount = Math.round(live.monthlyIncome * 0.05);
    recs.push({ id: "savings-rate", icon: PiggyBank, tone: "primary", title: "Boost your savings rate", save: `${currency(amount, { compact: true })}/mo`, saveAmount: amount, body: `You're saving ${Math.round(savingsRate * 100)}% of income. Moving just 5% more adds ${currency(amount)}/mo — that's ${currency(amount * 12)}/year.` });
  }

  if (live.totalDebt > 0) {
    const amount = Math.round(live.totalDebt * 0.03);
    recs.push({ id: "debt-paydown", icon: CreditCard, tone: "warn", title: "Pay down high-interest debt first", save: `~${currency(amount, { compact: true })}/mo`, saveAmount: amount, body: `You have ${currency(live.totalDebt)} in debt. At ~3% monthly interest, paying it down aggressively saves compounding costs.` });
  }

  recs.push({ id: accounts.length > 1 ? "consolidate-cash" : "emergency-fund", icon: TrendingUp, tone: "success", title: accounts.length > 1 ? "Consolidate idle cash" : "Build an emergency fund", save: `Up to ${currency(live.monthlyExpenses * 3, { compact: true })}`, saveAmount: 0, body: accounts.length > 1 ? `Spread across ${accounts.length} accounts. Consolidating idle balances into a single high-yield account maximizes interest.` : `Aim for 3-6 months of expenses (${currency(live.monthlyExpenses * 3, { compact: true })}–${currency(live.monthlyExpenses * 6, { compact: true })}).` });

  recs.push({ id: "fraud-alerts", icon: Shield, tone: "primary", title: "Enable fraud alerts on all accounts", save: "Peace of mind", saveAmount: 0, body: "Real-time alerts catch unusual spending patterns before they become problems. Enable push + email notifications." });

  if (live.flaggedTransactions.length > 0) {
    recs.push({ id: "review-flagged", icon: Zap, tone: "warn", title: `${live.flaggedTransactions.length} flagged transaction${live.flaggedTransactions.length > 1 ? "s" : ""} need review`, save: "Risk reduction", saveAmount: 0, body: `Review flagged transactions in Fraud Detection. ${live.flaggedTransactions.length} transaction${live.flaggedTransactions.length > 1 ? "s" : ""} scored with unusual patterns.` });
  }

  {
    const amount = Math.round(live.monthlyExpenses * 0.15);
    recs.push({ id: "cook-at-home", icon: Sparkles, tone: "primary", title: "Cook 2 more nights per week", save: `~${currency(amount, { compact: true })}/mo`, saveAmount: amount, body: `You spend ~${currency(live.monthlyExpenses)}/mo in total. Cutting 15% on dining translates to ~${currency(amount)}/mo in savings.` });
  }

  {
    const amount = Math.round(live.monthlyExpenses * 0.05);
    recs.push({ id: "audit-subscriptions", icon: Award, tone: "success", title: "Track subscriptions and auto-renewals", save: `~${currency(amount, { compact: true })}/mo`, saveAmount: amount, body: "Audit recurring charges. Cancelling unused subscriptions saves an average of 5% on monthly expenses." });
  }

  const decisions = prefs.recommendations;
  const decide = (id: string, title: string, status: "applied" | "snoozed") => {
    setPref("recommendations", { ...decisions, [id]: { status, at: Date.now() } });
    toast.success(status === "applied" ? `Marked "${title}" as applied` : `"${title}" snoozed for 7 days`);
  };
  const undecide = (id: string) => {
    const next = { ...decisions };
    delete next[id];
    setPref("recommendations", next);
  };

  // Snoozes expire after a week; applied ones stay grouped at the bottom.
  const SNOOZE_MS = 7 * 86400000;
  const statusOf = (id: string) => {
    const d = decisions[id];
    if (!d) return null;
    if (d.status === "snoozed" && Date.now() - d.at > SNOOZE_MS) return null;
    return d.status;
  };

  const open = recs.filter(r => statusOf(r.id) === null);
  const applied = recs.filter(r => statusOf(r.id) === "applied");
  const snoozed = recs.filter(r => statusOf(r.id) === "snoozed");

  // Only count what's still outstanding — applying a tip shouldn't keep inflating
  // the headline number.
  const totalSave = open.reduce((s, r) => s + r.saveAmount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="AI Assistant · Recommendations" title="Personalized recommendations" description="AI-curated actions ranked by impact on your bottom line." />

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <p className="text-xs uppercase tracking-widest text-primary font-semibold">Estimated remaining savings</p>
        <p className="text-4xl font-bold font-display mt-1">{currency(totalSave)}<span className="text-lg text-muted-foreground">/month</span></p>
        <p className="text-sm text-muted-foreground mt-2">
          Based on your <span className="font-bold">{accounts.length} account{accounts.length > 1 ? "s" : ""}</span> and{" "}
          <span className="font-bold">{currency(live.monthlyIncome)}/mo income</span>
          {applied.length > 0 && <> · <span className="font-bold text-success">{applied.length} applied</span></>}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {open.map((r) => {
          const Icon = r.icon;
          return (
            <div key={r.id} className="p-5 bg-card border border-border rounded-xl shadow-card hover-lift">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className={"size-10 rounded-xl bg-gradient-to-br to-transparent grid place-items-center " + toneMap[r.tone]}>
                  <Icon className="size-5" />
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase text-muted-foreground">Impact</p>
                  <p className="font-bold text-primary">{r.save}</p>
                </div>
              </div>
              <p className="font-semibold">{r.title}</p>
              <p className="text-sm text-muted-foreground mt-1">{r.body}</p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => decide(r.id, r.title, "applied")} className="flex-1 h-9 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90">Apply</button>
                <button onClick={() => decide(r.id, r.title, "snoozed")} className="h-9 px-4 rounded-lg border border-border text-xs font-semibold hover:bg-muted">Later</button>
              </div>
            </div>
          );
        })}
      </div>

      {open.length === 0 && (
        <div className="p-12 text-center border border-dashed border-border rounded-xl">
          <Award className="size-8 mx-auto mb-2 text-success" />
          <p className="font-semibold">Nothing outstanding</p>
          <p className="text-sm text-muted-foreground">You've actioned every recommendation. New ones appear as your spending changes.</p>
        </div>
      )}

      {(applied.length > 0 || snoozed.length > 0) && (
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
            {applied.length} applied · {snoozed.length} snoozed
          </p>
          <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
            {[...applied, ...snoozed].map((r) => {
              const status = statusOf(r.id);
              return (
                <div key={r.id} className="p-3 flex items-center justify-between gap-3 bg-card">
                  <div className="flex items-center gap-2 min-w-0">
                    {status === "applied"
                      ? <Check className="size-3.5 text-success shrink-0" />
                      : <Clock className="size-3.5 text-muted-foreground shrink-0" />}
                    <span className="text-sm truncate">{r.title}</span>
                  </div>
                  <button onClick={() => undecide(r.id)} className="text-xs text-primary hover:underline shrink-0">
                    {status === "applied" ? "Undo" : "Restore"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
