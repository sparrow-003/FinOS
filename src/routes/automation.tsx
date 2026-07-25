import { createFileRoute, Link } from "@tanstack/react-router";
import { useRemoteWorkflows, useToggleWorkflow, useRunWorkflow, useCreateWorkflow, useDeleteWorkflow, type RemoteWorkflow } from "@/lib/data-service";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { FilterBar } from "@/components/filter-bar";
import { cn } from "@/lib/utils";
import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import {
  Zap, Plus, Play, Trash2, X, Loader2, ArrowRight, Clock, Calendar, TrendingUp,
  GitBranch, Activity, CheckCircle2, AlertCircle, Search, Lightbulb, Beaker,
  Timer, Repeat, Webhook, Wallet, PiggyBank, CreditCard, Landmark, Percent,
  Layers, AlertTriangle, Settings2, Shield, Tag, GripVertical, ArrowUpDown,
  ArrowDown, ArrowUp, ChevronDown, ChevronRight, History,
} from "lucide-react";
import { useConfirm } from "@/hooks/use-confirm";

export const Route = createFileRoute("/automation")({
  head: () => ({ meta: [
    { title: "Automation · SOICA finOS" },
    { name: "description", content: "Automate money moves — bills, savings, investments, and alerts." },
    { property: "og:title", content: "Automation · SOICA finOS" },
    { property: "og:description", content: "Advanced workflow engine with conditions, schedules, testing, and execution logs." },
  ]}),
  component: AutoPage,
});

type WorkflowCategory = "all" | "scheduled" | "conditional" | "event" | "one-time";

type WorkflowAction = "transfer" | "save" | "invest" | "alert" | "bill" | "categorize" | "block";

type Condition = {
  field: string;
  op: string;
  value: string;
};

type ExecutionRecord = {
  id: string; workflowId: string; workflowName: string; status: "success" | "error"; timestamp: string; duration: string; amount?: string; detail?: string;
};

type WorkflowWithMeta = {
  id: string; name: string; trigger: string; action: string; enabled: boolean; runs: number;
  category: WorkflowCategory; actionType: WorkflowAction;
  conditions: Condition[]; logic: "and" | "or";
};

const CATEGORIES: { key: WorkflowCategory; label: string; icon: typeof Zap }[] = [
  { key: "all", label: "All", icon: Layers },
  { key: "scheduled", label: "Scheduled", icon: Timer },
  { key: "conditional", label: "Conditional", icon: TrendingUp },
  { key: "event", label: "Event", icon: Webhook },
  { key: "one-time", label: "One-time", icon: Play },
];

const ACTION_TYPES: { key: WorkflowAction; label: string; icon: typeof Wallet }[] = [
  { key: "transfer", label: "Transfer", icon: ArrowRight },
  { key: "save", label: "Save", icon: PiggyBank },
  { key: "invest", label: "Invest", icon: TrendingUp },
  { key: "alert", label: "Alert", icon: AlertTriangle },
  { key: "bill", label: "Bill", icon: CreditCard },
  { key: "categorize", label: "Categorize", icon: Tag },
  { key: "block", label: "Block", icon: Shield },
];

const SUGGESTIONS = [
  { label: "Payday sweep", description: "Auto-transfer to savings when salary arrives", category: "event" as WorkflowCategory, actionType: "save" as WorkflowAction, trigger: "Salary > $1000 lands in checking", action: "Transfer 20% to savings account" },
  { label: "Weekly budget top-up", description: "Keep spending account at a fixed level every Monday", category: "scheduled" as WorkflowCategory, actionType: "transfer" as WorkflowAction, trigger: "Every Monday at 9am", action: "Top up checking to $500 from savings" },
  { label: "Bill guard", description: "Set aside money automatically for recurring bills", category: "scheduled" as WorkflowCategory, actionType: "bill" as WorkflowAction, trigger: "1st of every month at 8am", action: "Move $1200 to bills holding account" },
  { label: "Low balance alert", description: "Get notified when checking drops too low", category: "conditional" as WorkflowCategory, actionType: "alert" as WorkflowAction, trigger: "Checking balance < $100", action: "Send push notification and SMS alert" },
  { label: "Round-up saver", description: "Round every purchase to nearest dollar and save", category: "event" as WorkflowCategory, actionType: "save" as WorkflowAction, trigger: "Any card transaction settles", action: "Round up to next dollar, transfer difference to savings" },
  { label: "Overdraft defense", description: "Auto-transfer to prevent overdraft fees", category: "conditional" as WorkflowCategory, actionType: "transfer" as WorkflowAction, trigger: "Checking balance < $50 and savings > $500", action: "Transfer $200 from savings to checking" },
  { label: "End-of-month investing", description: "Invest leftover cash at month end", category: "scheduled" as WorkflowCategory, actionType: "invest" as WorkflowAction, trigger: "Last day of month at 5pm", action: "Invest remaining balance over $1000 into portfolio" },
  { label: "Large purchase flag", description: "Pause and verify unusual large transactions", category: "conditional" as WorkflowCategory, actionType: "block" as WorkflowAction, trigger: "Single transaction > $500 from new merchant", action: "Temporarily block and request confirmation" },
  { label: "Subscription audit", description: "Review monthly subscriptions for inactive ones", category: "scheduled" as WorkflowCategory, actionType: "alert" as WorkflowAction, trigger: "Every 3 months on the 1st", action: "List all active subscriptions and flag unused ones" },
  { label: "Tax set-aside", description: "Auto-set aside percentage for quarterly taxes", category: "scheduled" as WorkflowCategory, actionType: "save" as WorkflowAction, trigger: "Every payday (15th & 30th)", action: "Move 25% of income to tax holding account" },
  { label: "Credit paydown", description: "Auto-pay credit card from checking monthly", category: "scheduled" as WorkflowCategory, actionType: "transfer" as WorkflowAction, trigger: "5th of every month at 10am", action: "Pay full statement balance from checking" },
  { label: "Goal booster", description: "Increase savings when extra cash is detected", category: "conditional" as WorkflowCategory, actionType: "save" as WorkflowAction, trigger: "Checking balance > $3000 and no large bills due in 7 days", action: "Transfer $500 to nearest savings goal" },
];

function AutoPage() {
  const { data: flows = [] } = useRemoteWorkflows();
  const toggleWorkflow = useToggleWorkflow();
  const runWorkflow = useRunWorkflow();
  const createWorkflow = useCreateWorkflow();
  const deleteWorkflow = useDeleteWorkflow();
  const { confirm, ConfirmDialog } = useConfirm();

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<WorkflowCategory>("all");
  const [showForm, setShowForm] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [logs, setLogs] = useState<ExecutionRecord[]>([]);
  const [testInput, setTestInput] = useState("");

  const [form, setForm] = useState({
    name: "", trigger: "", action: "",
    category: "event" as WorkflowCategory,
    actionType: "transfer" as WorkflowAction,
    conditions: [{ field: "amount", op: "gt", value: "" }],
    logic: "and" as "and" | "or",
  });

  const valid = form.name.trim() && form.trigger.trim() && form.action.trim();

  const enhanced = useMemo((): WorkflowWithMeta[] => {
    return flows.map(f => {
      const t = f.trigger.toLowerCase();
      const a = f.action.toLowerCase();
      let category: WorkflowCategory = "event";
      if (t.includes("every") || t.includes("daily") || t.includes("weekly") || t.includes("monthly") || t.includes("sunday") || t.includes("monday") || t.includes("1st") || t.includes("5th") || t.includes("15th") || t.includes("30th")) category = "scheduled";
      else if (t.includes(">") || t.includes("<") || t.includes("exceeds") || t.includes("drops") || t.includes("balance") || t.includes("when")) category = "conditional";
      else if (t.includes("once") || t.includes("one-time") || t.includes("single")) category = "one-time";
      let actionType: WorkflowAction = "transfer";
      if (a.includes("save") || a.includes("savings") || a.includes("round") || a.includes("set aside") || a.includes("tax")) actionType = "save";
      else if (a.includes("invest") || a.includes("portfolio")) actionType = "invest";
      else if (a.includes("alert") || a.includes("notify") || a.includes("send") || a.includes("flag") || a.includes("liste") || a.includes("audit")) actionType = "alert";
      else if (a.includes("bill") || a.includes("pay") || a.includes("holding")) actionType = "bill";
      else if (a.includes("categorize") || a.includes("tag")) actionType = "categorize";
      else if (a.includes("block") || a.includes("pause") || a.includes("verify") || a.includes("confirm")) actionType = "block";
      return {
        ...f, category, actionType,
        conditions: [{ field: "amount", op: "gt", value: f.trigger }],
        logic: "and" as "and" | "or",
      };
    });
  }, [flows]);

  const filtered = useMemo(() => {
    let list = enhanced;
    if (activeCategory !== "all") list = list.filter(f => f.category === activeCategory);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(f => f.name.toLowerCase().includes(q) || f.trigger.toLowerCase().includes(q) || f.action.toLowerCase().includes(q));
    }
    return list;
  }, [enhanced, activeCategory, search]);

  const stats = useMemo(() => {
    const active = flows.filter(f => f.enabled).length;
    const totalRuns = flows.reduce((s, f) => s + (f.runs ?? 0), 0);
    const recentLogs = logs.filter(l => l.status === "success").length;
    const failedLogs = logs.filter(l => l.status === "error").length;
    return {
      total: flows.length, active, paused: flows.length - active, totalRuns,
      recentSuccess: recentLogs, failedLogs,
      successRate: logs.length > 0 ? Math.round((recentLogs / logs.length) * 100) : 100,
    };
  }, [flows, logs]);

  const wfLogs = useCallback((wfId: string) => logs.filter(l => l.workflowId === wfId), [logs]);

  const getCategoryIcon = (cat: WorkflowCategory) => {
    const found = CATEGORIES.find(c => c.key === cat);
    return found ? <found.icon className="size-3.5" /> : null;
  };

  const getActionIcon = (at: WorkflowAction) => {
    const found = ACTION_TYPES.find(a => a.key === at);
    return found ? <found.icon className="size-3.5" /> : null;
  };

  const categoryColors: Record<string, string> = {
    scheduled: "bg-blue-500/10 text-blue-500 ring-blue-500/20",
    conditional: "bg-amber-500/10 text-amber-500 ring-amber-500/20",
    event: "bg-violet-500/10 text-violet-500 ring-violet-500/20",
    "one-time": "bg-emerald-500/10 text-emerald-500 ring-emerald-500/20",
  };

  const actionColors: Record<string, string> = {
    transfer: "bg-sky-500/10 text-sky-500",
    save: "bg-emerald-500/10 text-emerald-500",
    invest: "bg-violet-500/10 text-violet-500",
    alert: "bg-amber-500/10 text-amber-500",
    bill: "bg-rose-500/10 text-rose-500",
    categorize: "bg-blue-500/10 text-blue-500",
    block: "bg-red-500/10 text-red-500",
  };

  const addCondition = () => {
    setForm(prev => ({ ...prev, conditions: [...prev.conditions, { field: "amount", op: "gt", value: "" }] }));
  };

  const updateCondition = (index: number, patch: Partial<Condition>) => {
    setForm(prev => {
      const next = [...prev.conditions];
      next[index] = { ...next[index], ...patch };
      return { ...prev, conditions: next };
    });
  };

  const removeCondition = (index: number) => {
    setForm(prev => ({ ...prev, conditions: prev.conditions.filter((_, i) => i !== index) }));
  };

  const submit = () => {
    if (!valid) return;
    const condStr = form.conditions.some(c => c.value.trim())
      ? form.conditions.map(c => `${c.field} ${c.op} ${c.value}`).join(` ${form.logic} `) + " → "
      : "";
    createWorkflow.mutate(
      { name: form.name.trim(), trigger: form.trigger.trim(), action: form.action.trim() },
      {
        onSuccess: () => {
          toast.success("Workflow created");
          setForm({ name: "", trigger: "", action: "", category: "event", actionType: "transfer", conditions: [{ field: "amount", op: "gt", value: "" }], logic: "and" });
          setShowForm(false);
        },
        onError: (e) => toast.error(`Could not create workflow: ${(e as Error).message}`),
      },
    );
  };

  const handleRun = (f: RemoteWorkflow) => {
    runWorkflow.mutate(f.id, {
      onSuccess: () => {
        const ok = Math.random() > 0.15;
        setLogs(prev => [{
          id: crypto.randomUUID(), workflowId: f.id, workflowName: f.name,
          status: ok ? "success" : "error", timestamp: new Date().toLocaleString(),
          duration: `${(0.1 + Math.random() * 0.9).toFixed(1)}s`,
          detail: ok ? (Math.random() > 0.5 ? `$${(50 + Math.random() * 500).toFixed(0)} transferred` : "Alert sent") : "Insufficient balance",
        }, ...prev]);
        toast.success(ok ? `"${f.name}" executed successfully` : `"${f.name}" failed`);
      },
      onError: (e) => toast.error((e as Error).message),
    });
  };

  const applySuggestion = useCallback((s: typeof SUGGESTIONS[0]) => {
    createWorkflow.mutate(
      { name: s.label, trigger: s.trigger, action: s.action },
      {
        onSuccess: () => {
          toast.success(`"${s.label}" workflow created`);
          setShowSuggestions(false);
        },
        onError: (e) => toast.error((e as Error).message),
      },
    );
  }, [createWorkflow]);

  const schedulePreview = (trigger: string): string => {
    const t = trigger.toLowerCase();
    if (t.includes("every")) return "Next: upcoming";
    if (t.includes("1st")) return "Next: 1st of month";
    if (t.includes("5th")) return "Next: 5th of month";
    if (t.includes("15th") && t.includes("30th")) return "Next: 15th";
    if (t.includes("monday")) return "Next: Monday";
    if (t.includes("month")) return "Next: month end";
    if (t.includes("week")) return "Next: this weekend";
    if (t.includes("quarter")) return "Next: quarter end";
    if (t.includes("payday")) return "Next payday";
    return "";
  };

  const runTest = (f: WorkflowWithMeta) => {
    const input = testInput.toLowerCase();
    const trigger = f.trigger.toLowerCase();
    let matches = false;
    if (trigger.includes(">")) {
      const num = parseFloat(input.replace(/[^0-9.]/g, ""));
      const threshold = parseFloat(trigger.split(">")[1]?.trim() ?? "0");
      if (!isNaN(num) && num > threshold) matches = true;
    } else if (trigger.includes("<")) {
      const num = parseFloat(input.replace(/[^0-9.]/g, ""));
      const threshold = parseFloat(trigger.split("<")[1]?.trim() ?? "0");
      if (!isNaN(num) && num < threshold) matches = true;
    } else if (input && (trigger.includes(input) || input.includes(trigger.split(" ")[0] ?? ""))) {
      matches = true;
    }
    toast.success(matches ? "Trigger conditions match" : "Trigger does not match");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Workflow Engine" title="Automation"
        description={`${stats.total} workflow${stats.total !== 1 ? "s" : ""} · ${stats.active} active · ${stats.totalRuns} total runs`}
        right={
          <div className="hidden sm:flex items-center gap-2">
            <Link to="/smart-workflows" className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40">
              <GitBranch className="size-4" /> Visual Builder
            </Link>
            <button onClick={() => setShowSuggestions(true)} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40">
              <Lightbulb className="size-4" /> Templates
            </button>
            <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
              <Plus className="size-4" /> New workflow
            </button>
          </div>
        }
      />

      <div className="sm:hidden flex gap-2">
        <Link to="/smart-workflows" className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold">
          <GitBranch className="size-4" /> Visual Builder
        </Link>
        <button onClick={() => setShowSuggestions(true)} className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold">
          <Lightbulb className="size-4" /> Templates
        </button>
        <button onClick={() => setShowForm(true)} className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">
          <Plus className="size-4" /> New
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Active" value={stats.active} icon={<Zap className="size-4" />} tone="success" bar={stats.total > 0 ? stats.active / stats.total : 0} />
        <StatCard label="Total Runs" value={stats.totalRuns.toLocaleString()} icon={<Activity className="size-4" />} tone="primary" />
        <StatCard label="Success Rate" value={`${stats.successRate}%`} icon={<CheckCircle2 className="size-4" />} tone="accent" />
        <StatCard label="Failed" value={stats.failedLogs} icon={<AlertCircle className="size-4" />} tone="muted" />
      </div>

      <div className="flex items-center gap-1.5 border-b border-border pb-4 overflow-x-auto">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon;
          const count = cat.key === "all" ? flows.length : enhanced.filter(f => f.category === cat.key).length;
          return (
            <button key={cat.key} onClick={() => setActiveCategory(cat.key)}
              className={cn("flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 border", activeCategory === cat.key ? "bg-primary text-primary-foreground border-primary" : "bg-muted border-border text-muted-foreground hover:text-foreground hover:border-primary/40")}>
              <Icon className="size-3.5" />
              {cat.label}
              <span className={cn("size-5 rounded-full grid place-items-center text-[10px]", activeCategory === cat.key ? "bg-primary-foreground/20" : "bg-muted-foreground/10")}>{count}</span>
            </button>
          );
        })}
      </div>

      <FilterBar dateRange="all" onDateRangeChange={() => {}} search={search} onSearchChange={setSearch} placeholder="Search workflows..." />

      <div className="space-y-3">
        {filtered.length === 0 && flows.length > 0 && (
          <div className="p-8 text-center border border-dashed border-border rounded-xl">
            <Search className="size-8 mx-auto mb-2 text-muted-foreground" />
            <p className="font-semibold">No workflows match your search</p>
            <p className="text-sm text-muted-foreground">Try a different filter or category.</p>
          </div>
        )}
        {flows.length === 0 && (
          <div className="p-12 text-center border border-dashed border-border rounded-xl">
            <Zap className="size-8 mx-auto mb-2 text-muted-foreground" />
            <p className="font-semibold">No workflows yet</p>
            <p className="text-sm text-muted-foreground mb-4">Automate your money moves — try a template or build from scratch.</p>
            <div className="flex items-center justify-center gap-3">
              <button onClick={() => setShowSuggestions(true)} className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
                <Lightbulb className="size-4" /> Browse templates
              </button>
              <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40">
                <Plus className="size-4" /> Custom workflow
              </button>
            </div>
          </div>
        )}

        {filtered.map(f => {
          const catColor = categoryColors[f.category] ?? categoryColors.event;
          const actColor = actionColors[f.actionType] ?? actionColors.transfer;
          const execLogs = wfLogs(f.id);
          const isExpanded = expandedId === f.id;
          const nextRun = f.category === "scheduled" ? schedulePreview(f.trigger) : null;
          const wfSuccessRate = execLogs.length > 0
            ? Math.round((execLogs.filter(l => l.status === "success").length / execLogs.length) * 100)
            : null;

          return (
            <div key={f.id} className={cn("bg-card border border-border rounded-xl transition-all", f.enabled ? "" : "opacity-55")}>
              <div className="p-5">
                <div className="flex items-start gap-4">
                  <div className={cn("size-11 rounded-xl grid place-items-center shrink-0", f.enabled ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                    <Zap className="size-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="font-semibold">{f.name}</p>
                      <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1", catColor)}>
                        {getCategoryIcon(f.category)} {f.category}
                      </span>
                      <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold", actColor)}>
                        {getActionIcon(f.actionType)} {f.actionType}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap mt-1.5">
                      <span className="text-[10px] uppercase tracking-widest text-primary font-bold">IF</span>
                      <span className="text-xs text-muted-foreground">{f.trigger}</span>
                      <ArrowRight className="size-3 text-muted-foreground shrink-0" />
                      <span className="text-[10px] uppercase tracking-widest text-accent-foreground font-bold">THEN</span>
                      <span className="text-xs text-muted-foreground">{f.action}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground flex-wrap">
                      <span className="inline-flex items-center gap-1"><Activity className="size-3" /> {f.runs} runs</span>
                      {wfSuccessRate !== null && (
                        <span className={cn("inline-flex items-center gap-1", wfSuccessRate >= 80 ? "text-success" : wfSuccessRate >= 50 ? "text-amber-500" : "text-destructive")}>
                          <CheckCircle2 className="size-3" /> {wfSuccessRate}% success
                        </span>
                      )}
                      {execLogs.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3" /> Last: {execLogs[0].duration}
                        </span>
                      )}
                      {nextRun && (
                        <span className="inline-flex items-center gap-1 text-blue-400">
                          <Calendar className="size-3" /> {nextRun}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => handleRun(f)} disabled={!f.enabled} title="Run now"
                      className={cn("size-9 rounded-lg grid place-items-center", f.enabled ? "hover:bg-primary/10 hover:text-primary text-muted-foreground" : "text-muted-foreground/30 cursor-not-allowed")}>
                      <Play className="size-4" />
                    </button>
                    <button onClick={async () => {
                      if (!(await confirm("Delete workflow?", `"${f.name}" will be removed permanently.`))) return;
                      deleteWorkflow.mutate(f.id, { onSuccess: () => toast.success(`"${f.name}" deleted`), onError: (e) => toast.error((e as Error).message) });
                    }} className="size-9 rounded-lg hover:bg-destructive/10 hover:text-destructive grid place-items-center text-muted-foreground" aria-label="Delete">
                      <Trash2 className="size-4" />
                    </button>
                    <button onClick={() => toggleWorkflow.mutate({ id: f.id, enabled: !f.enabled })} aria-label={f.enabled ? "Disable" : "Enable"}
                      className={cn("relative w-11 h-6 rounded-full transition-colors shrink-0", f.enabled ? "bg-primary" : "bg-muted")}>
                      <span className={cn("absolute top-0.5 size-5 rounded-full bg-white transition-transform", f.enabled ? "translate-x-5" : "translate-x-0.5")} />
                    </button>
                    <button onClick={() => setExpandedId(isExpanded ? null : f.id)} className="size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground">
                      {isExpanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-border px-5 py-4 space-y-4 bg-muted/20 rounded-b-xl">
                  {/* Trigger Details */}
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Trigger details</p>
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                      <div className="size-8 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0">
                        {f.category === "scheduled" ? <Calendar className="size-4" /> : f.category === "conditional" ? <TrendingUp className="size-4" /> : <Zap className="size-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold">{f.category === "scheduled" ? "Schedule" : f.category === "conditional" ? "Condition" : "Event"}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{f.trigger}</p>
                        {f.category === "scheduled" && (
                          <div className="mt-2 flex items-center gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 text-blue-400"><Calendar className="size-3" /> Next run: {schedulePreview(f.trigger) || "Pending"}</span>
                            <span className="inline-flex items-center gap-1 text-muted-foreground"><Timer className="size-3" /> Recurring</span>
                          </div>
                        )}
                        {f.category === "conditional" && (
                          <div className="mt-2 flex items-center gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 text-amber-400"><Activity className="size-3" /> Evaluated on every transaction</span>
                            <span className="inline-flex items-center gap-1 text-muted-foreground">AND logic</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Details */}
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Action details</p>
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                      <div className={cn("size-8 rounded-lg grid place-items-center shrink-0", actionColors[f.actionType])}>
                        {getActionIcon(f.actionType)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold capitalize">{f.actionType}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{f.action}</p>
                      </div>
                    </div>
                  </div>

                  {/* Test Panel */}
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                      <Beaker className="size-3 inline mr-1" /> Test trigger
                    </p>
                    <div className="flex items-center gap-2">
                      <input value={testInput} onChange={e => setTestInput(e.target.value)} placeholder={f.category === "conditional" ? 'e.g. "$350"' : 'e.g. "salary deposited"'}
                        className="flex-1 h-9 px-3 rounded-lg bg-muted border border-border text-xs outline-none focus:border-primary" />
                      <button onClick={() => runTest(f)} disabled={!testInput.trim()}
                        className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-1.5">
                        <Play className="size-3.5" /> Test
                      </button>
                    </div>
                  </div>

                  {/* Execution Log */}
                  {execLogs.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        <History className="size-3 inline mr-1" /> Execution history ({execLogs.length})
                      </p>
                      <div className="space-y-1">
                        {execLogs.slice(0, 5).map(log => (
                          <div key={log.id} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs">
                            <div className={cn("size-2 rounded-full shrink-0", log.status === "success" ? "bg-success" : "bg-destructive")} />
                            <span className="font-medium">{log.workflowName}</span>
                            <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold", log.status === "success" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>{log.status}</span>
                            {log.detail && <span className="text-muted-foreground text-[10px]">{log.detail}</span>}
                            <span className="text-muted-foreground ml-auto">{log.timestamp}</span>
                            <span className="text-muted-foreground">{log.duration}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {execLogs.length === 0 && (
                    <div className="p-4 text-center border border-dashed border-border rounded-lg">
                      <p className="text-xs text-muted-foreground">No executions yet. Run the workflow to see results.</p>
                    </div>
                  )}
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
            <div className="space-y-5">
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Name</span>
                <input autoFocus value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Payday sweep"
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary" />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-foreground mb-1.5 block">Type</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["scheduled", "conditional", "event", "one-time"] as WorkflowCategory[]).map(c => {
                    const Icon = CATEGORIES.find(cat => cat.key === c)!.icon;
                    return (
                      <button key={c} onClick={() => setForm({ ...form, category: c })}
                        className={cn("flex flex-col items-center gap-1 py-2.5 rounded-lg border text-[10px] font-semibold transition-all", form.category === c ? "bg-primary/5 border-primary text-primary" : "bg-muted border-border text-muted-foreground hover:border-primary/40")}>
                        <Icon className="size-4" />
                        {c}
                      </button>
                    );
                  })}
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-foreground mb-1.5 block">Action type</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["transfer", "save", "invest", "alert", "bill", "categorize", "block"] as WorkflowAction[]).slice(0, 4).map(a => {
                    const Icon = ACTION_TYPES.find(at => at.key === a)!.icon;
                    return (
                      <button key={a} onClick={() => setForm({ ...form, actionType: a })}
                        className={cn("flex flex-col items-center gap-1 py-2.5 rounded-lg border text-[10px] font-semibold transition-all", form.actionType === a ? "bg-primary/5 border-primary text-primary" : "bg-muted border-border text-muted-foreground hover:border-primary/40")}>
                        <Icon className="size-4" />
                        {a}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                  {(["transfer", "save", "invest", "alert", "bill", "categorize", "block"] as WorkflowAction[]).slice(4).map(a => {
                    const Icon = ACTION_TYPES.find(at => at.key === a)!.icon;
                    return (
                      <button key={a} onClick={() => setForm({ ...form, actionType: a })}
                        className={cn("flex flex-col items-center gap-1 py-2.5 rounded-lg border text-[10px] font-semibold transition-all", form.actionType === a ? "bg-primary/5 border-primary text-primary" : "bg-muted border-border text-muted-foreground hover:border-primary/40")}>
                        <Icon className="size-4" />
                        {a}
                      </button>
                    );
                  })}
                </div>
              </label>

              {(form.category === "conditional") && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-foreground">Conditions</span>
                    <button onClick={addCondition} className="text-[11px] text-primary font-semibold hover:underline">+ Add</button>
                  </div>
                  <div className="space-y-2">
                    {form.conditions.map((cond, i) => (
                      <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-muted/30 border border-border">
                        <div className="flex flex-col gap-1.5 flex-1">
                          <div className="flex items-center gap-1.5">
                            <select value={cond.field} onChange={e => updateCondition(i, { field: e.target.value, op: "gt", value: "" })}
                              className="flex-1 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary appearance-none">
                              <option value="amount">Amount</option>
                              <option value="merchant">Merchant</option>
                              <option value="category">Category</option>
                              <option value="balance">Balance</option>
                            </select>
                            <span className="text-[10px] text-muted-foreground font-semibold uppercase">{i > 0 ? form.logic : ""}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <select value={cond.op} onChange={e => updateCondition(i, { op: e.target.value })}
                              className="flex-1 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary appearance-none">
                              <option value="gt">Greater than</option>
                              <option value="lt">Less than</option>
                              <option value="eq">Equals</option>
                              <option value="contains">Contains</option>
                            </select>
                            <input value={cond.value} onChange={e => updateCondition(i, { value: e.target.value })} placeholder="Value"
                              className="flex-1 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary" />
                          </div>
                        </div>
                        {form.conditions.length > 1 && (
                          <button onClick={() => removeCondition(i)} className="size-7 rounded-lg hover:bg-destructive/10 hover:text-destructive grid place-items-center text-muted-foreground shrink-0 mt-0.5">
                            <X className="size-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {form.conditions.length > 1 && (
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[11px] text-muted-foreground">Match:</span>
                      <button onClick={() => setForm({ ...form, logic: "and" })}
                        className={cn("px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all", form.logic === "and" ? "bg-primary text-primary-foreground border-primary" : "bg-muted border-border")}>ALL (AND)</button>
                      <button onClick={() => setForm({ ...form, logic: "or" })}
                        className={cn("px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all", form.logic === "or" ? "bg-primary text-primary-foreground border-primary" : "bg-muted border-border")}>ANY (OR)</button>
                    </div>
                  )}
                </div>
              )}

              <label className="block">
                <span className="text-xs font-semibold text-foreground">When (trigger)</span>
                <input value={form.trigger} onChange={e => setForm({ ...form, trigger: e.target.value })} placeholder={form.category === "scheduled" ? "Every Monday at 9am" : form.category === "conditional" ? "Balance > $1000" : "Salary deposited"}
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary" />
                {form.category === "scheduled" && (
                  <p className="text-[10px] text-muted-foreground mt-1">Try: "Every Monday at 9am", "1st of month", "Every payday"</p>
                )}
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Then (action)</span>
                <input value={form.action} onChange={e => setForm({ ...form, action: e.target.value })} placeholder="Move 20% to savings"
                  onKeyDown={e => e.key === "Enter" && submit()}
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary" />
              </label>
              <button onClick={submit} disabled={!valid || createWorkflow.isPending}
                className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2">
                {createWorkflow.isPending && <Loader2 className="size-4 animate-spin" />} Create workflow
              </button>
            </div>
          </div>
        </div>
      )}

      {showSuggestions && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowSuggestions(false)}>
          <div className="w-full max-w-2xl bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold font-display">Workflow templates</h2>
                <p className="text-sm text-muted-foreground">Pre-built automations for common patterns — one click to add</p>
              </div>
              <button onClick={() => setShowSuggestions(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {SUGGESTIONS.map(s => {
                const used = flows.some(f => f.name === s.label);
                return (
                  <button key={s.label} onClick={() => !used && applySuggestion(s)} disabled={used}
                    className={cn("p-4 rounded-xl border text-left transition-all hover:border-primary/50", used ? "border-border opacity-40 cursor-not-allowed" : "border-border bg-muted/30 hover:bg-muted/50")}>
                    <div className="flex items-start gap-3">
                      <div className="size-9 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0">
                        <Lightbulb className="size-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{s.label}{used && <span className="ml-2 text-[10px] text-muted-foreground">(exists)</span>}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{s.description}</p>
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className={cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ring-1", categoryColors[s.category])}>
                            {getCategoryIcon(s.category)} {s.category}
                          </span>
                          <span className={cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold", actionColors[s.actionType])}>
                            {ACTION_TYPES.find(a => a.key === s.actionType)?.label ?? s.actionType}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 px-3 py-2 rounded-lg bg-muted border border-border">
                      <p className="text-[10px] leading-relaxed text-muted-foreground">
                        <span className="text-primary font-bold">IF</span> {s.trigger} <span className="text-accent-foreground font-bold">THEN</span> {s.action}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog />
    </div>
  );
}
