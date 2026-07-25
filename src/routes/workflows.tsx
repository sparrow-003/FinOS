import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Play, Plus, Sparkles, Trash2, Workflow, Zap } from "lucide-react";
import { SectionHeading } from "@/components/finos-ui";

export const Route = createFileRoute("/workflows")({
  component: WorkflowsPage,
  head: () => ({
    meta: [
      { title: "Workflows · SOICA finOS" },
      { name: "description", content: "Natural-language financial automations that run against your live data." },
      { property: "og:title", content: "Workflows · SOICA finOS" },
      { property: "og:description", content: "Describe an automation in plain English — SOICA builds it." },
    ],
  }),
});

type Rule = {
  id: string;
  prompt: string;
  trigger: string;
  action: string;
  enabled: boolean;
  runs: number;
};

const SEED: Rule[] = [
  {
    id: "r1",
    prompt: "Alert me when any single vendor payment exceeds $10,000",
    trigger: "Outflow > $10,000 to a single vendor",
    action: "Send Slack alert to #finance + hold payment for review",
    enabled: true, runs: 3,
  },
  {
    id: "r2",
    prompt: "Sweep excess above $500k from Operating to Tax Reserve on the 5th",
    trigger: "Monthly · 5th at 09:00 IST",
    action: "Transfer (Operating balance − $500,000) to Tax Reserve",
    enabled: true, runs: 4,
  },
  {
    id: "r3",
    prompt: "Auto-block new payees under 24h old with amount > $5k",
    trigger: "New payee < 24h AND amount > $5,000",
    action: "Block transaction and require dual approval",
    enabled: false, runs: 0,
  },
];

const SUGGESTED = [
  "Move idle cash above $1M to overnight sweep every Friday",
  "Flag any payroll change > 5% from last month",
  "Auto-pay AWS invoice if within ±10% of average",
];

function parsePrompt(prompt: string): { trigger: string; action: string } {
  const p = prompt.toLowerCase();
  let trigger = "Custom trigger";
  let action = "Custom action";

  if (p.includes("exceed") || p.includes("above") || p.includes(">")) {
    const m = p.match(/\$?([\d,]+)k?/);
    trigger = `Amount above ${m ? "$" + m[1] : "threshold"}`;
  }
  if (p.match(/every|weekly|monthly|daily|friday|monday/)) {
    trigger = "Scheduled · " + (p.match(/(weekly|monthly|daily|friday|monday|tuesday|wednesday|thursday|saturday|sunday)/)?.[0] ?? "custom");
  }
  if (p.includes("new payee") || p.includes("new vendor")) {
    trigger = "New payee detected";
  }
  if (p.includes("alert") || p.includes("notify") || p.includes("slack") || p.includes("email")) {
    action = "Send notification " + (p.includes("slack") ? "to Slack" : p.includes("email") ? "via email" : "in-app");
  }
  if (p.includes("block") || p.includes("hold")) action = "Block or hold transaction for approval";
  if (p.includes("transfer") || p.includes("sweep") || p.includes("move")) action = "Transfer funds between accounts";
  if (p.includes("pay") && !p.includes("payee")) action = "Auto-approve and release payment";

  return { trigger, action };
}

function WorkflowsPage() {
  const [rules, setRules] = useState<Rule[]>(SEED);
  const [draft, setDraft] = useState("");
  const [preview, setPreview] = useState<{ trigger: string; action: string } | null>(null);

  const onDraftChange = (v: string) => {
    setDraft(v);
    setPreview(v.trim() ? parsePrompt(v) : null);
  };

  const create = () => {
    if (!draft.trim() || !preview) return;
    const r: Rule = {
      id: `r${Date.now()}`,
      prompt: draft.trim(),
      trigger: preview.trigger,
      action: preview.action,
      enabled: true,
      runs: 0,
    };
    setRules((rs) => [r, ...rs]);
    setDraft(""); setPreview(null);
  };

  const toggle = (id: string) =>
    setRules((rs) => rs.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  const remove = (id: string) => setRules((rs) => rs.filter((r) => r.id !== id));
  const run = (id: string) =>
    setRules((rs) => rs.map((r) => (r.id === id ? { ...r, runs: r.runs + 1 } : r)));

  return (
    <div className="max-w-6xl mx-auto px-8 py-10">
      <SectionHeading
        eyebrow="Smart Workflows"
        title="Describe it. SOICA builds it."
        description="Natural-language automations that trigger on your live transactions and account balances."
      />

      {/* Prompt composer */}
      <div className="bg-card border border-border rounded-2xl shadow-card p-6 mb-8">
        <div className="flex items-center gap-2 mb-3">
          <div className="size-8 rounded-lg gradient-primary grid place-items-center">
            <Sparkles className="size-4 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold">Create a workflow</p>
            <p className="text-xs text-muted-foreground">Write it like you'd explain it to a colleague</p>
          </div>
        </div>

        <textarea
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder="e.g. Alert me if any vendor payment exceeds $10,000…"
          rows={3}
          className="w-full p-4 rounded-xl bg-muted/40 border border-border focus:border-primary focus:bg-background focus:outline-none text-sm resize-none transition-all"
        />

        {preview && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 animate-fade-in-up">
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-primary mb-1">When</p>
              <p className="text-sm font-medium">{preview.trigger}</p>
            </div>
            <div className="p-4 rounded-xl bg-accent/10 border border-accent/25">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-accent-foreground mb-1">Then</p>
              <p className="text-sm font-medium">{preview.action}</p>
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex flex-wrap gap-2">
            {SUGGESTED.map((s) => (
              <button
                key={s}
                onClick={() => onDraftChange(s)}
                className="px-2.5 py-1 rounded-full text-[11px] bg-muted text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
          <button
            onClick={create}
            disabled={!preview}
            className="px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            <Plus className="size-4" /> Create workflow
          </button>
        </div>
      </div>

      {/* Rules list */}
      <div className="space-y-3">
        {rules.map((r) => (
          <div key={r.id} className="bg-card border border-border rounded-xl p-5 hover-lift group animate-fade-in-up">
            <div className="flex items-start gap-4">
              <div className={"size-10 rounded-lg grid place-items-center shrink-0 " + (r.enabled ? "gradient-primary" : "bg-muted")}>
                <Workflow className={"size-5 " + (r.enabled ? "text-primary-foreground" : "text-muted-foreground")} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{r.prompt}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/10 text-primary font-medium">
                    <Zap className="size-3" /> {r.trigger}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent/15 text-accent-foreground font-medium">
                    → {r.action}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted text-muted-foreground font-mono">
                    {r.runs} runs
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => run(r.id)}
                  className="size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-primary transition-colors"
                  title="Test run"
                >
                  <Play className="size-4" />
                </button>
                <button
                  onClick={() => toggle(r.id)}
                  className={
                    "relative w-11 h-6 rounded-full transition-colors " +
                    (r.enabled ? "bg-primary" : "bg-muted")
                  }
                >
                  <span
                    className={
                      "absolute top-0.5 size-5 bg-white rounded-full shadow transition-transform " +
                      (r.enabled ? "translate-x-5" : "translate-x-0.5")
                    }
                  />
                </button>
                <button
                  onClick={() => remove(r.id)}
                  className="size-9 rounded-lg hover:bg-destructive/10 grid place-items-center text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
