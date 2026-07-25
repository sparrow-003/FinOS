import { createFileRoute } from "@tanstack/react-router";
import { GOALS, currency, monthlySavings } from "@/lib/finos-data";
import { SectionHeading } from "@/components/finos-ui";
import { Plus, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/goals")({
  head: () => ({ meta: [
    { title: "Savings Goals · SOICA finOS" },
    { name: "description", content: "Set, track, and automate progress toward your goals." },
    { property: "og:title", content: "Savings Goals · SOICA finOS" },
    { property: "og:description", content: "AI keeps your goals on pace with automatic transfers." },
  ]}),
  component: Goals,
});

function Goals() {
  const totalTarget = GOALS.reduce((s, g) => s + g.target, 0);
  const totalSaved = GOALS.reduce((s, g) => s + g.saved, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Budget & Savings" title="Savings goals" description="AI-projected timelines with automatic transfers."
        right={<button className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"><Plus className="size-4" /> New goal</button>} />

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary font-semibold">Total across all goals</p>
            <p className="mt-1 text-3xl font-bold font-display">{currency(totalSaved, { compact: true })} <span className="text-lg text-muted-foreground">of {currency(totalTarget, { compact: true })}</span></p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Auto-contribute</p>
            <p className="font-bold">{currency(monthlySavings() * 0.4, { compact: true })}/mo</p>
          </div>
        </div>
        <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full gradient-primary" style={{ width: `${(totalSaved / totalTarget) * 100}%` }} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {GOALS.map(g => {
          const pct = Math.round((g.saved / g.target) * 100);
          const remaining = g.target - g.saved;
          const monthsLeft = Math.ceil((+new Date(g.deadline) - Date.now()) / (1000 * 60 * 60 * 24 * 30));
          const needed = Math.round(remaining / Math.max(1, monthsLeft));
          return (
            <div key={g.id} className="p-6 bg-card border border-border rounded-xl shadow-card hover-lift">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-3xl">{g.emoji}</p>
                  <p className="mt-2 font-bold font-display">{g.name}</p>
                  <p className="text-xs text-muted-foreground">By {new Date(g.deadline).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold tabular-nums">{pct}%</p>
                  <p className="text-xs text-muted-foreground">{monthsLeft} months left</p>
                </div>
              </div>
              <div className="h-2.5 bg-muted rounded-full overflow-hidden mb-3">
                <div className="h-full gradient-primary transition-all duration-1000" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="text-muted-foreground">Saved: </span>
                  <span className="font-semibold">{currency(g.saved)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Need: </span>
                  <span className="font-semibold text-primary">{currency(needed)}/mo</span>
                </div>
              </div>
              <button className="mt-4 w-full h-9 rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2"><TrendingUp className="size-3.5" /> Auto-transfer {currency(needed)}/mo</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
