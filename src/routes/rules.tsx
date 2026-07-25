import { createFileRoute } from "@tanstack/react-router";
import { RULES } from "@/lib/finos-data";
import { SectionHeading } from "@/components/finos-ui";
import { useState } from "react";
import { Plus, GitBranch } from "lucide-react";

export const Route = createFileRoute("/rules")({
  head: () => ({ meta: [
    { title: "Rules · SOICA finOS" },
    { name: "description", content: "Define IF/THEN rules for categorization, alerts, and controls." },
    { property: "og:title", content: "Rules · SOICA finOS" },
    { property: "og:description", content: "IF-THEN money logic — every transaction, your rules." },
  ]}),
  component: RulesPage,
});

function RulesPage() {
  const [rules, setRules] = useState(RULES);
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Smart Workflows" title="Rules" description="IF/THEN logic evaluated on every transaction."
        right={<button className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"><Plus className="size-4" /> New rule</button>} />

      <div className="space-y-3">
        {rules.map(r => (
          <div key={r.id} className="p-5 bg-card border border-border rounded-xl">
            <div className="flex items-start gap-4">
              <div className="size-10 rounded-xl gradient-primary grid place-items-center shrink-0">
                <GitBranch className="size-4 text-primary-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] uppercase tracking-widest text-primary font-bold">IF</span>
                  <span className="text-sm">{r.when}</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap mt-1">
                  <span className="text-[10px] uppercase tracking-widest text-accent-foreground font-bold">THEN</span>
                  <span className="text-sm">{r.then}</span>
                </div>
              </div>
              <button
                onClick={() => setRules(list => list.map(x => x.id === r.id ? { ...x, enabled: !x.enabled } : x))}
                className={"relative w-11 h-6 rounded-full transition-colors shrink-0 " + (r.enabled ? "bg-primary" : "bg-muted")}
              >
                <span className={"absolute top-0.5 size-5 rounded-full bg-white transition-transform " + (r.enabled ? "translate-x-5" : "translate-x-0.5")} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <p className="text-xs uppercase tracking-widest text-primary font-semibold">Coming soon</p>
        <p className="mt-2 text-sm">Natural language rules: "Whenever I get paid, put 20% into savings and 10% into my investment account."</p>
      </div>
    </div>
  );
}
