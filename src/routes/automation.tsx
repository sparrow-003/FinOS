import { createFileRoute } from "@tanstack/react-router";
import { WORKFLOWS } from "@/lib/finos-data";
import { SectionHeading } from "@/components/finos-ui";
import { useState } from "react";
import { Zap, Plus, Play } from "lucide-react";

export const Route = createFileRoute("/automation")({
  head: () => ({ meta: [
    { title: "Automation · SOICA finOS" },
    { name: "description", content: "Automate money moves — bills, savings, investments." },
    { property: "og:title", content: "Automation · SOICA finOS" },
    { property: "og:description", content: "Smart workflows that manage your money for you." },
  ]}),
  component: Auto,
});

function Auto() {
  const [flows, setFlows] = useState(WORKFLOWS);
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Smart Workflows" title="Automation" description="Rules that run themselves — bills, savings, transfers, alerts."
        right={<button className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"><Plus className="size-4" /> New workflow</button>} />

      <div className="grid grid-cols-3 gap-4">
        <div className="p-5 bg-card border border-border rounded-xl">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Active</p>
          <p className="text-3xl font-bold font-display">{flows.filter(f => f.enabled).length}</p>
        </div>
        <div className="p-5 bg-card border border-border rounded-xl">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Total runs</p>
          <p className="text-3xl font-bold font-display">{flows.reduce((s, f) => s + f.runs, 0)}</p>
        </div>
        <div className="p-5 bg-card border border-border rounded-xl">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">This month</p>
          <p className="text-3xl font-bold font-display">42</p>
        </div>
      </div>

      <div className="space-y-3">
        {flows.map(f => (
          <div key={f.id} className="p-5 bg-card border border-border rounded-xl">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className={"size-11 rounded-xl grid place-items-center shrink-0 " + (f.enabled ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                  <Zap className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{f.name}</p>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium">When:</span> {f.trigger} · <span className="font-medium">Then:</span> {f.action}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-muted-foreground">Runs</p>
                  <p className="font-bold tabular-nums">{f.runs}</p>
                </div>
                <button className="size-9 rounded-lg hover:bg-muted grid place-items-center" aria-label="Run now"><Play className="size-4" /></button>
                <button
                  onClick={() => setFlows(list => list.map(x => x.id === f.id ? { ...x, enabled: !x.enabled } : x))}
                  className={"relative w-11 h-6 rounded-full transition-colors " + (f.enabled ? "bg-primary" : "bg-muted")}
                  aria-label="Toggle"
                >
                  <span className={"absolute top-0.5 size-5 rounded-full bg-white transition-transform " + (f.enabled ? "translate-x-5" : "translate-x-0.5")} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
