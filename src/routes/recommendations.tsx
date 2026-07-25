import { createFileRoute } from "@tanstack/react-router";
import { SectionHeading } from "@/components/finos-ui";
import { Sparkles, TrendingUp, PiggyBank, CreditCard, Repeat, Shield, Zap, Award } from "lucide-react";

export const Route = createFileRoute("/recommendations")({
  head: () => ({ meta: [
    { title: "Recommendations · SOICA finOS" },
    { name: "description", content: "Personalized AI recommendations for your money." },
    { property: "og:title", content: "Recommendations · SOICA finOS" },
    { property: "og:description", content: "Save more, spend less, invest better — tailored to you." },
  ]}),
  component: Recs,
});

const RECS = [
  { icon: Repeat,     tone: "danger",  title: "Cancel duplicate Netflix subscription",  save: "$23/mo",  body: "You're paying $15.99 for Netflix Standard and $22.99 for Netflix Premium. Same account." },
  { icon: PiggyBank,  tone: "primary", title: "Move idle cash to high-yield savings",   save: "$18/mo",  body: "Your Chase Checking has $8.4k earning 0.01%. Marcus offers 4.5% — a 450× improvement." },
  { icon: CreditCard, tone: "warn",    title: "Pay down Sapphire Preferred first",       save: "$36/mo",  body: "24.9% APR × $685 balance = compounding cost. Pay this before Amex Gold (22.4%)." },
  { icon: TrendingUp, tone: "success", title: "Increase 401k contribution by 2%",        save: "$104/mo pre-tax", body: "You're at 6%. Employer matches up to 8% — you're leaving free money on the table." },
  { icon: Shield,     tone: "primary", title: "Enable freeze on new payees > $500",      save: "Peace of mind", body: "Blocks fraud like today's $320 CryptoPay attempt automatically." },
  { icon: Zap,        tone: "warn",    title: "Refinance auto loan with SoFi",           save: "$42/mo",  body: "Current 6.9% APR. You qualify for 5.4% based on your improved credit score." },
  { icon: Award,      tone: "success", title: "Use Amex Gold for groceries",             save: "$21/mo cashback", body: "4× points on groceries vs Sapphire's 1×. You spend $528/mo on groceries." },
  { icon: Sparkles,   tone: "primary", title: "Cook 2 more nights per week",             save: "$80/mo",  body: "You spend $380/mo on delivery. Two home-cooked nights cuts that by ~20%." },
];

const toneMap = {
  danger:  "text-destructive from-destructive/15",
  warn:    "text-accent-foreground from-accent/15",
  primary: "text-primary from-primary/15",
  success: "text-success from-success/15",
};

function Recs() {
  const totalSave = RECS.filter(r => r.save.includes("$")).reduce((s, r) => s + parseInt(r.save.replace(/[^0-9]/g, "")), 0);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="AI Assistant · Recommendations" title="Personalized recommendations" description="AI-curated actions ranked by impact on your bottom line." />

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <p className="text-xs uppercase tracking-widest text-primary font-semibold">Total potential savings</p>
        <p className="text-4xl font-bold font-display mt-1">${totalSave}<span className="text-lg text-muted-foreground">/month</span></p>
        <p className="text-sm text-muted-foreground mt-2">If you apply every recommendation below, that's <span className="font-bold text-foreground">${totalSave * 12}/year</span> back in your pocket.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {RECS.map((r, i) => {
          const Icon = r.icon;
          return (
            <div key={i} className="p-5 bg-card border border-border rounded-xl shadow-card hover-lift">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className={"size-10 rounded-xl bg-gradient-to-br to-transparent grid place-items-center " + toneMap[r.tone as keyof typeof toneMap]}>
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
                <button className="flex-1 h-9 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90">Apply</button>
                <button className="h-9 px-4 rounded-lg border border-border text-xs font-semibold hover:bg-muted">Later</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
