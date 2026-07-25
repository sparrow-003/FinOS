import { createFileRoute } from "@tanstack/react-router";
import { useRemoteWorkflows, useCreateWorkflow, useToggleWorkflow, useRunWorkflow, useDeleteWorkflow, useTransactions, useGoals, type RemoteWorkflow } from "@/lib/data-service";
import { TriggerRow, ConditionRows, ActionRows, type BuilderOptions } from "@/components/automation-builder";
import { describeConditions, describeWorkflow, triggerSpec, validateConfig, type WorkflowConfig } from "@/lib/automation/schema";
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
  description: string;
  icon: ReactNode;
  category: string;
  config: WorkflowConfig;
};

// Templates are executable configs — picking one arms a workflow that really
// runs, rather than saving a sentence that describes one.
const TEMPLATES: WorkflowTemplate[] = [
  {
    name: "Payday sweep", description: "Move a fifth of every paycheck into savings the moment it lands",
    icon: <TrendingUp className="size-5" />, category: "savings",
    config: {
      trigger: { type: "incomeReceived", params: {} },
      conditions: [], logic: "and",
      actions: [{ type: "transferPercentToGoal", params: { goal: "Emergency Fund", percent: 20 } }],
    },
  },
  {
    name: "Low balance guard", description: "Warn you before an overdraft, not after",
    icon: <Zap className="size-5" />, category: "protection",
    config: {
      trigger: { type: "lowBalance", params: { amount: 200 } },
      conditions: [], logic: "and",
      actions: [{ type: "notify", params: { message: "Balance is running low — pause non-essential spending" } }],
    },
  },
  {
    name: "Round-up savings", description: "Bank the spare change from every purchase",
    icon: <Sparkles className="size-5" />, category: "savings",
    config: {
      trigger: { type: "everyTransaction", params: {} },
      conditions: [{ field: "isIncome", op: "isFalse" }], logic: "and",
      actions: [{ type: "roundUpToGoal", params: { goal: "Emergency Fund", multiplier: 1 } }],
    },
  },
  {
    name: "Overspend alert", description: "Tell you the moment a budget is blown",
    icon: <Terminal className="size-5" />, category: "alerts",
    config: {
      trigger: { type: "budgetExceeded", params: {} },
      conditions: [], logic: "and",
      actions: [{ type: "notify", params: { message: "A budget has been exceeded this month" } }],
    },
  },
  {
    name: "Weekly digest", description: "A Sunday summary of the week's spending",
    icon: <BarChart3 className="size-5" />, category: "monitoring",
    config: {
      trigger: { type: "weeklyOn", params: { day: "Sunday" } },
      conditions: [{ field: "isIncome", op: "isFalse" }], logic: "and",
      actions: [{ type: "notify", params: { message: "This week: {count} transactions" } }],
    },
  },
  {
    name: "Large transaction review", description: "Hold anything over $5,000 until you confirm",
    icon: <Puzzle className="size-5" />, category: "security",
    config: {
      trigger: { type: "transactionOver", params: { amount: 5000 } },
      conditions: [{ field: "isIncome", op: "isFalse" }], logic: "and",
      actions: [{ type: "requireApproval", params: {} }, { type: "alert", params: { message: "Large payment to {merchant}: ${amount}", severity: "critical" } }],
    },
  },
  {
    name: "Fraud response", description: "Alert immediately on anything the risk engine distrusts",
    icon: <Search className="size-5" />, category: "security",
    config: {
      trigger: { type: "riskOver", params: { score: 70 } },
      conditions: [], logic: "and",
      actions: [{ type: "flagForReview", params: {} }, { type: "alert", params: { message: "High-risk: {merchant} ${amount}", severity: "critical" } }],
    },
  },
  {
    name: "Monthly budget trim", description: "Tighten the dining budget by 10% on the 1st",
    icon: <Calendar className="size-5" />, category: "monitoring",
    config: {
      trigger: { type: "monthlyOn", params: { day: 1 } },
      conditions: [], logic: "and",
      actions: [{ type: "adjustBudget", params: { category: "dining", percent: -10 } }],
    },
  },
];

const EMPTY_WORKFLOW: WorkflowConfig = {
  trigger: { type: "everyTransaction", params: {} },
  conditions: [],
  logic: "and",
  actions: [{ type: "notify", params: { message: "Automation fired" } }],
};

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
  const [name, setName] = useState("");
  const [config, setConfig] = useState<WorkflowConfig>(EMPTY_WORKFLOW);
  const [executionLogs, setExecutionLogs] = useState<ExecutionLog[]>([]);

  const { data: transactions = [] } = useTransactions();
  const { data: goals = [] } = useGoals();

  const builderOptions = useMemo<BuilderOptions>(() => ({
    categories: [...new Set(transactions.map((t: any) => t.category).filter(Boolean))].sort(),
    merchants: [...new Set(transactions.map((t: any) => t.merchant).filter(Boolean))].sort().slice(0, 200),
    accounts: [...new Set(transactions.map((t: any) => t.accountName ?? t.accountId).filter(Boolean))] as string[],
    goals: goals.map((g: any) => g.name).filter(Boolean),
  }), [transactions, goals]);

  const configErrors = useMemo(() => validateConfig(config as any), [config]);
  const described = useMemo(() => describeWorkflow(config), [config]);
  const valid = !!name.trim() && configErrors.length === 0;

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
      { name: name.trim(), trigger: described.trigger, action: described.action, config },
      {
        onSuccess: () => {
          toast.success("Workflow created and armed");
          setExecutionLogs(prev => [{
            id: crypto.randomUUID(), workflowId: crypto.randomUUID(), workflowName: name.trim(),
            status: "success", timestamp: new Date().toLocaleString(), duration: "—",
            result: `Created — fires when ${described.trigger}`,
          }, ...prev]);
          setName("");
          setConfig(EMPTY_WORKFLOW);
          setShowForm(false);
        },
        onError: (e) => toast.error(`Could not create workflow: ${(e as Error).message}`),
      },
    );
  };

  /**
   * Runs the workflow through the engine and reports what actually happened.
   * `dryRun` evaluates everything but writes nothing, so you can see the
   * outcome before committing to it.
   */
  const handleRun = (w: RemoteWorkflow, dryRun = false) => {
    const started = Date.now();
    runWorkflow.mutate({ id: w.id, dryRun }, {
      onSuccess: (r: any) => {
        const effects = (r.effects ?? []).map((e: any) => e.summary).join("; ");
        const result = r.fired
          ? `${dryRun ? "Dry run — " : ""}${r.reason}. Matched ${r.matched}.${effects ? ` ${effects}` : ""}`
          : `Did not fire — ${r.reason}`;
        setExecutionLogs(prev => [{
          id: crypto.randomUUID(), workflowId: w.id, workflowName: w.name,
          status: r.fired ? "success" : "error",
          timestamp: new Date().toLocaleString(),
          duration: `${((Date.now() - started) / 1000).toFixed(1)}s`,
          result,
        }, ...prev]);
        if (r.fired) toast.success(dryRun ? `"${w.name}" would run — ${r.matched} matched` : `"${w.name}" ran — ${r.matched} matched`);
        else toast.info(`"${w.name}" did not fire — ${r.reason}`);
      },
      onError: (e) => toast.error((e as Error).message),
    });
  };

  const applyTemplate = useCallback((t: WorkflowTemplate) => {
    const summary = describeWorkflow(t.config);
    createWorkflow.mutate(
      { name: t.name, trigger: summary.trigger, action: summary.action, config: t.config },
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
    // A configured workflow knows its own kind; text sniffing is the fallback
    // for rows created before the engine.
    const kind = w.config?.trigger ? triggerSpec(w.config.trigger.type)?.kind : undefined;
    if (kind === "schedule") return { label: "Scheduled", color: "bg-blue-500/10 text-blue-500 ring-blue-500/20" };
    if (kind === "manual") return { label: "Manual", color: "bg-muted text-muted-foreground ring-border" };
    if (kind === "event") return { label: "Event", color: "bg-violet-500/10 text-violet-500 ring-violet-500/20" };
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
                  <button onClick={() => handleRun(w, true)} title="Dry run — evaluate against live data, change nothing"
                    className="h-9 px-2.5 rounded-lg text-[11px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground">
                    Dry run
                  </button>
                  <button onClick={async () => {
                    // A real run can move money, so it asks first.
                    const mutating = (w.config?.actions ?? []).some(a => ["transferToGoal", "transferPercentToGoal", "roundUpToGoal", "setBudget", "adjustBudget"].includes(a.type));
                    if (mutating && !(await confirm("Run this workflow?", `"${w.name}" will ${w.action}. This changes your data.`))) return;
                    handleRun(w);
                  }} disabled={!w.enabled} title="Run now"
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
                      <p className="text-[11px] text-muted-foreground">
                        {w.config?.conditions?.length
                          ? describeConditions(w.config.conditions, w.config.logic)
                          : "Always execute"}
                      </p>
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
          <div className="w-full max-w-2xl bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-display">Create workflow</h2>
              <button onClick={() => setShowForm(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>

            <div className="space-y-5">
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Workflow name</span>
                <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Payday sweep"
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary" />
              </label>

              <div>
                <p className="text-xs font-semibold text-foreground mb-2"><span className="text-primary">WHEN</span> this happens</p>
                <TriggerRow
                  trigger={config.trigger}
                  onChange={(trigger) => setConfig(c => ({ ...c, trigger }))}
                  options={builderOptions}
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-foreground mb-2"><span className="text-amber-500">AND</span> these conditions hold</p>
                <ConditionRows
                  conditions={config.conditions}
                  logic={config.logic}
                  onChange={(conditions) => setConfig(c => ({ ...c, conditions }))}
                  onLogicChange={(logic) => setConfig(c => ({ ...c, logic }))}
                  options={builderOptions}
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-foreground mb-2"><span className="text-accent-foreground">THEN</span> do this</p>
                <ActionRows
                  actions={config.actions}
                  onChange={(actions) => setConfig(c => ({ ...c, actions }))}
                  options={builderOptions}
                />
              </div>

              <div className="px-3 py-2.5 rounded-xl bg-muted/50 border border-border">
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Fires when <span className="text-foreground font-medium">{described.trigger}</span>, then will{" "}
                  <span className="text-foreground font-medium">{described.action}</span>.
                </p>
              </div>

              {configErrors.length > 0 && (
                <div className="space-y-1">
                  {configErrors.map((e, i) => <p key={i} className="text-[11px] text-destructive">{e}</p>)}
                </div>
              )}

              <button onClick={submit} disabled={!valid || createWorkflow.isPending}
                className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2">
                {createWorkflow.isPending && <Loader2 className="size-4 animate-spin" />} Create workflow
              </button>
              <p className="text-[10px] text-muted-foreground text-center">
                Test it with <span className="font-semibold">Dry run</span> on the card before letting it move money.
              </p>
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
                        <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
                          Fires when {describeWorkflow(t.config).trigger}, then {describeWorkflow(t.config).action}.
                        </p>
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
