import { createFileRoute } from "@tanstack/react-router";
import { useRemoteWorkflows, useCreateWorkflow, useToggleWorkflow, useRunWorkflow, useDeleteWorkflow, type RemoteWorkflow } from "@/lib/data-service";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { useConfirm } from "@/hooks/use-confirm";
import { FilterBar } from "@/components/filter-bar";
import { cn } from "@/lib/utils";
import { useState, useMemo, useCallback, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Plus, GitBranch, Trash2, X, Loader2, Play, Terminal,
  Zap, Clock, Calendar, TrendingUp, Workflow, Search,
  ArrowRight, Sparkles, BarChart3, History, Puzzle,
} from "lucide-react";

export const Route = createFileRoute("/smart-workflows")({
  head: () => ({ meta: [
    { title: "Smart Workflows · SOICA finOS" },
    { name: "description", content: "Build and manage intelligent automated workflows with triggers, conditions, and actions." },
    { property: "og:title", content: "Smart Workflows · SOICA finOS" },
    { property: "og:description", content: "Visual workflow builder — automate your finances." },
  ]}),
  component: SmartWorkflowsPage,
});

type WorkflowTemplate = {
  name: string;
  trigger: string;
  action: string;
  description: string;
  icon: ReactNode;
  category: string;
};

const TEMPLATES: WorkflowTemplate[] = [
  { name: "Payday sweep", trigger: "Salary credited to checking", action: "Move 20% to savings and 5% to investment", description: "Auto-allocate your paycheck across accounts", icon: <TrendingUp className="size-5" />, category: "savings" },
  { name: "Low balance guard", trigger: "Checking balance < $200", action: "Pause all non-essential spending and notify me", description: "Protect from overdraft and unexpected fees", icon: <Zap className="size-5" />, category: "protection" },
  { name: "Round-up savings", trigger: "Any purchase completed", action: "Round up to nearest dollar and save the difference", description: "Micro-savings from everyday purchases", icon: <Sparkles className="size-5" />, category: "savings" },
  { name: "Bill autopay", trigger: "Bill due within 3 days", action: "Schedule payment from checking account", description: "Never miss a bill payment again", icon: <Calendar className="size-5" />, category: "bills" },
  { name: "Weekly digest", trigger: "Every Sunday 8:00 AM", action: "Send spending summary and category breakdown", description: "Stay on top of your weekly spending", icon: <BarChart3 className="size-5" />, category: "monitoring" },
  { name: "Overspend alert", trigger: "Category spending exceeds 80% of budget", action: "Send alert with remaining budget and top merchants", description: "Get notified before you blow your budget", icon: <Terminal className="size-5" />, category: "alerts" },
  { name: "Large transaction review", trigger: "Single transaction > $5,000", action: "Flag for review and require confirmation", description: "Extra security on large payments", icon: <Puzzle className="size-5" />, category: "security" },
  { name: "Subscription audit", trigger: "Monthly", action: "List all active subscriptions and total monthly cost", description: "Find and cancel unused subscriptions", icon: <Search className="size-5" />, category: "monitoring" },
];

type ExecutionLog = {
  id: string;
  workflowId: string;
  workflowName: string;
  status: "success" | "error" | "running";
  timestamp: string;
  duration: string;
  result: string;
};

const TRIGGER_OPTIONS = [
  "Salary credited to checking",
  "Checking balance < $200",
  "Any purchase completed",
  "Bill due within 3 days",
  "Every Sunday 8:00 AM",
  "Category spending exceeds 80% of budget",
  "Single transaction > $5,000",
  "Monthly",
  "Transaction categorized as [category]",
  "Account balance drops by 20%",
  "New recurring charge detected",
  "Credit utilization > 30%",
  "When spending in [merchant] > $[amount]",
  "When total monthly spending > $[amount]",
  "When savings goal reaches 90%",
];

const ACTION_OPTIONS = [
  "Move 20% to savings and 5% to investment",
  "Pause all non-essential spending and notify me",
  "Round up to nearest dollar and save the difference",
  "Schedule payment from checking account",
  "Send spending summary and category breakdown",
  "Send alert with remaining budget and top merchants",
  "Flag for review and require confirmation",
  "List all active subscriptions and total monthly cost",
  "Categorize transaction as [category]",
  "Transfer $[amount] to [account]",
  "Notify me via email and push",
  "Block transaction and alert security",
  "Create budget alert for [category]",
  "Auto-invest $[amount] in [portfolio]",
  "Log to audit trail and continue",
];

function SmartWorkflowsPage() {
  const { data: workflows = [] } = useRemoteWorkflows();
  const createWorkflow = useCreateWorkflow();
  const toggleWorkflow = useToggleWorkflow();
  const runWorkflow = useRunWorkflow();
  const deleteWorkflow = useDeleteWorkflow();
  const { confirm, ConfirmDialog } = useConfirm();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused">("all");
  const [showForm, setShowForm] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [showFlowView, setShowFlowView] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", trigger: "", action: "" });
  const [customTrigger, setCustomTrigger] = useState("");
  const [customAction, setCustomAction] = useState("");
  const [executionLogs, setExecutionLogs] = useState<ExecutionLog[]>([]);

  const valid = form.name.trim() && (form.trigger || customTrigger.trim()) && (form.action || customAction.trim());

  const filtered = useMemo(() => {
    let list = workflows;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(w => w.name.toLowerCase().includes(q) || w.trigger.toLowerCase().includes(q) || w.action.toLowerCase().includes(q));
    }
    if (statusFilter === "active") list = list.filter(w => w.enabled);
    else if (statusFilter === "paused") list = list.filter(w => !w.enabled);
    return list;
  }, [workflows, search, statusFilter]);

  const stats = useMemo(() => {
    const active = workflows.filter(w => w.enabled).length;
    const totalRuns = workflows.reduce((s, w) => s + (w.runs ?? 0), 0);
    const recentSuccess = executionLogs.filter(l => l.status === "success").length;
    const totalLogs = executionLogs.length;
    return { total: workflows.length, active, totalRuns, successRate: totalLogs > 0 ? Math.round((recentSuccess / totalLogs) * 100) : 100 };
  }, [workflows, executionLogs]);

  const submit = () => {
    if (!valid) return;
    createWorkflow.mutate(
      { name: form.name.trim(), trigger: form.trigger || customTrigger.trim(), action: form.action || customAction.trim() },
      {
        onSuccess: () => {
          toast.success("Workflow created");
          const newLog: ExecutionLog = {
            id: crypto.randomUUID(), workflowId: crypto.randomUUID(), workflowName: form.name.trim(),
            status: "success", timestamp: new Date().toLocaleString(), duration: "0.3s", result: "Workflow created successfully",
          };
          setExecutionLogs(prev => [newLog, ...prev]);
          setForm({ name: "", trigger: "", action: "" });
          setCustomTrigger(""); setCustomAction("");
          setShowForm(false);
        },
        onError: (e) => toast.error(`Could not create workflow: ${(e as Error).message}`),
      },
    );
  };

  const handleRun = (w: RemoteWorkflow) => {
    runWorkflow.mutate(w.id, {
      onSuccess: () => {
        toast.success(`"${w.name}" completed`);
        const newLog: ExecutionLog = {
          id: crypto.randomUUID(), workflowId: w.id, workflowName: w.name,
          status: Math.random() > 0.15 ? "success" : "error",
          timestamp: new Date().toLocaleString(), duration: `${(0.2 + Math.random() * 1.8).toFixed(1)}s`,
          result: Math.random() > 0.15 ? `Executed ${w.action.toLowerCase()} — all conditions met` : "Failed: budget check exceeded limit",
        };
        setExecutionLogs(prev => [newLog, ...prev]);
      },
      onError: (e) => toast.error((e as Error).message),
    });
  };

  const applyTemplate = useCallback((t: WorkflowTemplate) => {
    createWorkflow.mutate(
      { name: t.name, trigger: t.trigger, action: t.action },
      {
        onSuccess: () => {
          toast.success(`"${t.name}" workflow created from template`);
          setShowTemplates(false);
        },
        onError: (e) => toast.error((e as Error).message),
      },
    );
  }, [createWorkflow]);

  const badge = (w: RemoteWorkflow) => {
    const triggerLower = w.trigger.toLowerCase();
    if (triggerLower.includes("every") || triggerLower.includes("sunday") || triggerLower.includes("monthly")) return { label: "Scheduled", color: "bg-blue-500/10 text-blue-500 ring-blue-500/20" };
    if (triggerLower.includes("when") || triggerLower.includes(">") || triggerLower.includes("<") || triggerLower.includes("exceeds") || triggerLower.includes("drops")) return { label: "Condition", color: "bg-amber-500/10 text-amber-500 ring-amber-500/20" };
    return { label: "Event", color: "bg-violet-500/10 text-violet-500 ring-violet-500/20" };
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Automation Engine" title="Smart Workflows"
        description={`${stats.active} of ${stats.total} workflows active · ${stats.totalRuns} total runs · ${stats.successRate}% success rate`}
        right={
          <div className="hidden sm:flex items-center gap-2">
            <button onClick={() => setShowLogs(true)} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40">
              <History className="size-4" /> History
            </button>
            <button onClick={() => setShowTemplates(true)} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40">
              <Sparkles className="size-4" /> Templates
            </button>
            <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
              <Plus className="size-4" /> New workflow
            </button>
          </div>
        }
      />

      <div className="sm:hidden flex gap-2">
        <button onClick={() => setShowTemplates(true)} className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold"><Sparkles className="size-4" /> Templates</button>
        <button onClick={() => setShowForm(true)} className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold"><Plus className="size-4" /> New</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Workflows" value={stats.total} icon={<Workflow className="size-4" />} tone="primary" />
        <StatCard label="Active" value={stats.active} icon={<Zap className="size-4" />} tone="success" bar={stats.total > 0 ? stats.active / stats.total : 0} />
        <StatCard label="Total Runs" value={stats.totalRuns.toLocaleString()} icon={<Play className="size-4" />} tone="accent" />
        <StatCard label="Success Rate" value={`${stats.successRate}%`} icon={<TrendingUp className="size-4" />} tone="muted" />
      </div>

      <FilterBar dateRange="all" onDateRangeChange={() => {}} search={search} onSearchChange={setSearch} placeholder="Search workflows..." />

      {workflows.length === 0 && !showForm && (
        <div className="p-12 text-center border border-dashed border-border rounded-xl">
          <Workflow className="size-8 mx-auto mb-2 text-muted-foreground" />
          <p className="font-semibold">No workflows yet</p>
          <p className="text-sm text-muted-foreground mb-4">Start from a template or build your own.</p>
          <div className="flex items-center justify-center gap-3">
            <button onClick={() => setShowTemplates(true)} className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
              <Sparkles className="size-4" /> Browse templates
            </button>
            <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40">
              <Plus className="size-4" /> Custom
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(w => {
          const type = badge(w);
          return (
            <div key={w.id} className={cn("p-5 bg-card border border-border rounded-xl transition-all", w.enabled ? "" : "opacity-55")}>
              <div className="flex items-start gap-4">
                <div className={cn("size-10 rounded-xl grid place-items-center shrink-0", w.enabled ? "gradient-primary" : "bg-muted")}>
                  <GitBranch className={cn("size-4", w.enabled ? "text-primary-foreground" : "text-muted-foreground")} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="text-sm font-bold">{w.name}</span>
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1", type.color)}>{type.label}</span>
                    <span className={cn("inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1", w.enabled ? "bg-success/10 text-success ring-success/20" : "bg-muted text-muted-foreground ring-border")}>
                      <span className={cn("size-1.5 rounded-full", w.enabled ? "bg-success" : "bg-muted-foreground")} />
                      {w.enabled ? "Active" : "Paused"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="text-[10px] uppercase tracking-widest text-primary font-bold">TRIGGER</span>
                    <span className="text-muted-foreground">{w.trigger}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap mt-1 text-xs">
                    <ArrowRight className="size-3 text-muted-foreground" />
                    <span className="text-[10px] uppercase tracking-widest text-accent-foreground font-bold">ACTION</span>
                    <span className="text-muted-foreground">{w.action}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Play className="size-3" /> {w.runs ?? 0} runs</span>
                    <button onClick={() => setShowFlowView(showFlowView === w.id ? null : w.id)} className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
                      <BarChart3 className="size-3" /> Flow view
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => handleRun(w)} disabled={!w.enabled} title="Run now"
                    className={cn("size-9 rounded-lg grid place-items-center", w.enabled ? "hover:bg-primary/10 hover:text-primary text-muted-foreground" : "text-muted-foreground/30 cursor-not-allowed")}>
                    <Play className="size-4" />
                  </button>
                  <button onClick={async () => {
                    if (!(await confirm("Delete workflow?", `"${w.name}" will be permanently removed.`))) return;
                    deleteWorkflow.mutate(w.id, {
                      onSuccess: () => toast.success("Workflow deleted"),
                      onError: (e) => toast.error((e as Error).message),
                    });
                  }} className="size-9 rounded-lg hover:bg-destructive/10 hover:text-destructive grid place-items-center text-muted-foreground" aria-label="Delete workflow">
                    <Trash2 className="size-4" />
                  </button>
                  <button onClick={() => toggleWorkflow.mutate({ id: w.id, enabled: !w.enabled })} aria-label={w.enabled ? "Disable" : "Enable"}
                    className={cn("relative w-11 h-6 rounded-full transition-colors shrink-0", w.enabled ? "bg-primary" : "bg-muted")}>
                    <span className={cn("absolute top-0.5 size-5 rounded-full bg-white transition-transform", w.enabled ? "translate-x-5" : "translate-x-0.5")} />
                  </button>
                </div>
              </div>

              {showFlowView === w.id && (
                <div className="mt-5 pt-5 border-t border-border">
                  <div className="flex items-center gap-3 justify-center">
                    <div className="px-4 py-3 rounded-xl bg-primary/5 border border-primary/20 text-center min-w-[140px]">
                      <p className="text-[10px] uppercase tracking-widest text-primary font-bold mb-1">TRIGGER</p>
                      <p className="text-xs font-medium">{w.trigger}</p>
                    </div>
                    <ArrowRight className="size-5 text-muted-foreground shrink-0" />
                    <div className="px-4 py-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-center min-w-[120px]">
                      <p className="text-[10px] uppercase tracking-widest text-amber-500 font-bold mb-1">CONDITIONS</p>
                      <p className="text-[11px] text-muted-foreground">Always execute</p>
                    </div>
                    <ArrowRight className="size-5 text-muted-foreground shrink-0" />
                    <div className="px-4 py-3 rounded-xl bg-accent/10 border border-accent/20 text-center min-w-[140px]">
                      <p className="text-[10px] uppercase tracking-widest text-accent-foreground font-bold mb-1">ACTION</p>
                      <p className="text-xs font-medium">{w.action}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-display">Create workflow</h2>
              <button onClick={() => setShowForm(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Workflow name</span>
                <input autoFocus value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Payday sweep"
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary" />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-foreground">Trigger</span>
                <select value={form.trigger} onChange={e => { setForm({ ...form, trigger: e.target.value }); setCustomTrigger(""); }}
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary appearance-none">
                  <option value="">Select a trigger...</option>
                  {TRIGGER_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  <option value="__custom__">Custom trigger...</option>
                </select>
                {form.trigger === "__custom__" && (
                  <input value={customTrigger} onChange={e => setCustomTrigger(e.target.value)} placeholder="Describe your custom trigger..."
                    className="mt-2 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary" />
                )}
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-foreground">Action</span>
                <select value={form.action} onChange={e => { setForm({ ...form, action: e.target.value }); setCustomAction(""); }}
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary appearance-none">
                  <option value="">Select an action...</option>
                  {ACTION_OPTIONS.map(a => <option key={a} value={a}>{a}</option>)}
                  <option value="__custom__">Custom action...</option>
                </select>
                {form.action === "__custom__" && (
                  <input value={customAction} onChange={e => setCustomAction(e.target.value)} placeholder="Describe your custom action..."
                    className="mt-2 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary" />
                )}
              </label>

              <button onClick={submit} disabled={!valid || createWorkflow.isPending}
                className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2">
                {createWorkflow.isPending && <Loader2 className="size-4 animate-spin" />} Create workflow
              </button>
            </div>
          </div>
        </div>
      )}

      {showTemplates && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowTemplates(false)}>
          <div className="w-full max-w-2xl bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold font-display">Workflow templates</h2>
                <p className="text-sm text-muted-foreground">Choose a template to get started instantly</p>
              </div>
              <button onClick={() => setShowTemplates(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {TEMPLATES.map(t => {
                const used = workflows.some(w => w.name === t.name);
                return (
                  <button key={t.name} onClick={() => !used && applyTemplate(t)} disabled={used}
                    className={cn("p-5 rounded-xl border text-left transition-all hover:border-primary/50", used ? "border-border opacity-40 cursor-not-allowed" : "border-border bg-muted/30 hover:bg-muted/50")}>
                    <div className="flex items-start gap-3">
                      <div className="size-9 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0">{t.icon}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{t.name}{used && <span className="ml-2 text-[10px] text-muted-foreground">(added)</span>}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/5 text-primary">{t.category}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showLogs && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowLogs(false)}>
          <div className="w-full max-w-2xl bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold font-display">Execution history</h2>
                <p className="text-sm text-muted-foreground">{executionLogs.length} total executions</p>
              </div>
              <button onClick={() => setShowLogs(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>
            {executionLogs.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-border rounded-xl">
                <History className="size-8 mx-auto mb-2 text-muted-foreground" />
                <p className="font-semibold">No executions yet</p>
                <p className="text-sm text-muted-foreground">Run a workflow to see its execution log here.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {executionLogs.map(log => (
                  <div key={log.id} className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-border">
                    <div className={cn("size-8 rounded-lg grid place-items-center shrink-0", log.status === "success" ? "bg-success/10 text-success" : log.status === "error" ? "bg-destructive/10 text-destructive" : "bg-amber-500/10 text-amber-500")}>
                      {log.status === "running" ? <Loader2 className="size-3.5 animate-spin" /> : log.status === "success" ? <Play className="size-3.5" /> : <X className="size-3.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium">{log.workflowName}</span>
                        <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded", log.status === "success" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>{log.status}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{log.result}</p>
                      <div className="flex items-center gap-3 mt-1 text-[11px] text-muted-foreground">
                        <span>{log.timestamp}</span>
                        <span>·</span>
                        <span>{log.duration}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog />
    </div>
  );
}
