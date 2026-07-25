import { createFileRoute } from "@tanstack/react-router";
import { useRemoteRules, useToggleRule, useCreateRule, useDeleteRule, useTransactions, usePreviewRule, useGoals, type RemoteRule } from "@/lib/data-service";
import { ConditionRows, ActionRows, BuilderPreview, type BuilderOptions, type PreviewState } from "@/components/automation-builder";
import { actionSpec, describeRule, validateConfig, type RuleConfig } from "@/lib/automation/schema";
import { planRule } from "@/lib/automation/engine";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { FilterBar } from "@/components/filter-bar";
import { cn } from "@/lib/utils";
import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import {
  Plus, GitBranch, Trash2, X, Loader2, Lightbulb, Beaker,
  ArrowUpDown, Tag, AlertTriangle, Settings2, ArrowRight,
  ArrowDown, ArrowUp, GripVertical, Search, Play, CheckCircle2,
  Layers, FileText, EyeOff, Shield,
} from "lucide-react";
import { useConfirm } from "@/hooks/use-confirm";

export const Route = createFileRoute("/rules")({
  head: () => ({ meta: [
    { title: "Rules · SOICA finOS" },
    { name: "description", content: "Define intelligent rules for categorization, alerts, controls, and automation." },
    { property: "og:title", content: "Rules · SOICA finOS" },
    { property: "og:description", content: "IF-THEN money logic — advanced rule engine with conditions, testing, and prioritization." },
  ]}),
  component: RulesPage,
});

type RuleCategory = "all" | "categorization" | "alerts" | "automation" | "controls";

// The condition vocabulary lives in @/lib/automation/schema so the builder, the
// engine and the AI all read the same list.
type RuleWithMeta = {
  id: string;
  when: string;
  then: string;
  enabled: boolean;
  config?: RuleConfig | null;
  category: RuleCategory;
  priority: number;
};

const CATEGORIES: { key: RuleCategory; label: string; icon: typeof Tag }[] = [
  { key: "all", label: "All Rules", icon: Layers },
  { key: "categorization", label: "Categorization", icon: Tag },
  { key: "alerts", label: "Alerts", icon: AlertTriangle },
  { key: "automation", label: "Automation", icon: Settings2 },
  { key: "controls", label: "Controls", icon: Shield },
];

// Each suggestion is a real, executable config — clicking one creates a rule
// that runs, not a sentence describing one.
const SUGGESTIONS: { label: string; description: string; category: RuleCategory; config: RuleConfig }[] = [
  {
    label: "Large grocery spend", description: "Flag grocery trips over $200", category: "alerts",
    config: {
      conditions: [{ field: "amount", op: "gt", value: 200 }, { field: "category", op: "eq", value: "groceries" }],
      logic: "and",
      actions: [{ type: "alert", params: { message: "Big grocery run at {merchant}: ${amount}", severity: "warning" } }],
    },
  },
  {
    label: "Subscription catcher", description: "Tag every recurring charge so none go unnoticed", category: "categorization",
    config: {
      conditions: [{ field: "isSubscription", op: "isTrue" }],
      logic: "and",
      actions: [{ type: "tag", params: { tag: "recurring" } }],
    },
  },
  {
    label: "High-risk blocker", description: "Block anything the fraud engine scores above 80", category: "controls",
    config: {
      conditions: [{ field: "risk", op: "gt", value: 80 }],
      logic: "and",
      actions: [{ type: "block", params: {} }, { type: "alert", params: { message: "Blocked {merchant} — risk too high", severity: "critical" } }],
    },
  },
  {
    label: "Payday saver", description: "Move 10% of every incoming payment into savings", category: "automation",
    config: {
      conditions: [{ field: "isIncome", op: "isTrue" }, { field: "amount", op: "gt", value: 500 }],
      logic: "and",
      actions: [{ type: "transferPercentToGoal", params: { goal: "Emergency Fund", percent: 10 } }],
    },
  },
  {
    label: "Weekend spending watch", description: "Alert on large Saturday purchases", category: "alerts",
    config: {
      conditions: [{ field: "dayOfWeek", op: "eq", value: "Saturday" }, { field: "amount", op: "gt", value: 300 }],
      logic: "and",
      actions: [{ type: "alert", params: { message: "Weekend spend: {merchant} ${amount}", severity: "info" } }],
    },
  },
  {
    label: "Rent guard", description: "Hold anything that looks like rent until you approve it", category: "controls",
    config: {
      conditions: [{ field: "merchant", op: "contains", value: "rent" }],
      logic: "or",
      actions: [{ type: "requireApproval", params: {} }],
    },
  },
  {
    label: "Coffee tracker", description: "File every coffee shop run under dining", category: "categorization",
    config: {
      conditions: [{ field: "merchant", op: "contains", value: "starbucks" }],
      logic: "or",
      actions: [{ type: "categorize", params: { category: "dining" } }],
    },
  },
  {
    label: "Round-up savings", description: "Round every purchase up and bank the difference", category: "automation",
    config: {
      conditions: [{ field: "isIncome", op: "isFalse" }],
      logic: "and",
      actions: [{ type: "roundUpToGoal", params: { goal: "Emergency Fund", multiplier: 1 } }],
    },
  },
  {
    label: "Late-night purchases", description: "Flag anything bought after midnight", category: "alerts",
    config: {
      conditions: [{ field: "hour", op: "between", value: 0, value2: 5 }, { field: "amount", op: "gt", value: 100 }],
      logic: "and",
      actions: [{ type: "flagForReview", params: {} }],
    },
  },
];

const EMPTY_CONFIG: RuleConfig = {
  conditions: [{ field: "amount", op: "gt", value: "" }],
  logic: "and",
  actions: [{ type: "alert", params: { message: "{merchant} charged ${amount}", severity: "warning" } }],
};

function RulesPage() {
  const { data: rules = [] } = useRemoteRules();
  const toggleRule = useToggleRule();
  const createRule = useCreateRule();
  const deleteRule = useDeleteRule();
  const { data: transactions = [] } = useTransactions();
  const { confirm, ConfirmDialog } = useConfirm();

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<RuleCategory>("all");
  const [showForm, setShowForm] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showTest, setShowTest] = useState<string | null>(null);
  const [testAmount, setTestAmount] = useState("150");
  const [testMerchant, setTestMerchant] = useState("Amazon");
  const [testResult, setTestResult] = useState<{ matches: boolean; rule?: RemoteRule; detail?: string } | null>(null);

  const [config, setConfig] = useState<RuleConfig>(EMPTY_CONFIG);
  const [formCategory, setFormCategory] = useState<RuleCategory>("categorization");
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const previewRule = usePreviewRule();
  const { data: goals = [] } = useGoals();

  // Dropdown choices come from the data the user actually has, so a rule can
  // only ever name a real category, merchant or goal.
  const builderOptions = useMemo<BuilderOptions>(() => ({
    categories: [...new Set(transactions.map((t: any) => t.category).filter(Boolean))].sort(),
    merchants: [...new Set(transactions.map((t: any) => t.merchant).filter(Boolean))].sort().slice(0, 200),
    accounts: [...new Set(transactions.map((t: any) => t.accountName ?? t.accountId).filter(Boolean))] as string[],
    goals: goals.map((g: any) => g.name).filter(Boolean),
  }), [transactions, goals]);

  const configErrors = useMemo(() => validateConfig(config as any), [config]);
  const valid = configErrors.length === 0;
  const described = useMemo(() => describeRule(config), [config]);

  const runPreview = useCallback(() => {
    if (configErrors.length) { setPreview({ errors: configErrors }); return; }
    setPreview({ loading: true });
    previewRule.mutate(config, {
      onSuccess: (r: any) => setPreview(r),
      onError: (e) => setPreview({ errors: [(e as Error).message] }),
    });
  }, [config, configErrors, previewRule]);

  const enhanced = useMemo((): RuleWithMeta[] => {
    return rules.map((r, i) => {
      // A configured rule states its own group; text sniffing is only the
      // fallback for rows created before the engine existed.
      let category: RuleCategory = "categorization";
      const group = r.config?.actions?.[0] ? actionSpec(r.config.actions[0].type)?.group : undefined;
      if (group) {
        category = group as RuleCategory;
      } else {
        const th = r.then.toLowerCase();
        if (th.includes("alert") || th.includes("notify") || th.includes("flag")) category = "alerts";
        else if (th.includes("transfer") || th.includes("move") || th.includes("save") || th.includes("invest") || th.includes("schedule")) category = "automation";
        else if (th.includes("block") || th.includes("2fa") || th.includes("confirm") || th.includes("require")) category = "controls";
      }
      return { ...r, category, priority: i };
    });
  }, [rules]);

  const filtered = useMemo(() => {
    let list = enhanced;
    if (activeCategory !== "all") list = list.filter(r => r.category === activeCategory);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(r => r.when.toLowerCase().includes(q) || r.then.toLowerCase().includes(q));
    }
    return list;
  }, [enhanced, activeCategory, search]);

  const stats = useMemo(() => {
    const active = rules.filter(r => r.enabled).length;
    const byCat = rules.reduce((acc, r) => {
      const c = enhanced.find(e => e.id === r.id)?.category ?? "categorization";
      acc[c] = (acc[c] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return { total: rules.length, active, ...byCat } as Record<string, number>;
  }, [rules, enhanced]);

  const submit = () => {
    if (!valid) return;
    const { when, then } = described;
    createRule.mutate(
      { when, then, config },
      {
        onSuccess: () => {
          toast.success("Rule created and live");
          setConfig(EMPTY_CONFIG);
          setPreview(null);
          setShowForm(false);
        },
        onError: (e) => toast.error(`Could not create rule: ${(e as Error).message}`),
      },
    );
  };

  const applySuggestion = useCallback((s: typeof SUGGESTIONS[0]) => {
    const { when, then } = describeRule(s.config);
    createRule.mutate(
      { when, then, config: s.config },
      {
        onSuccess: () => {
          toast.success(`"${s.label}" rule created`);
          setShowSuggestions(false);
        },
        onError: (e) => toast.error((e as Error).message),
      },
    );
  }, [createRule]);

  /**
   * Runs the rule's real config against a made-up transaction through the same
   * engine that evaluates it in production — so the answer here is the answer
   * you get later, not a guess from reading the summary text.
   */
  const runTest = (r: RemoteRule) => {
    const amt = parseFloat(testAmount);
    if (isNaN(amt)) { toast.error("Enter a valid test amount"); return; }
    if (!r.config) {
      setTestResult({ matches: false, rule: r, detail: "This rule predates the engine and has no conditions to evaluate. Re-create it to make it testable." });
      return;
    }
    const sample = {
      date: new Date().toISOString(),
      merchant: testMerchant,
      amount: -Math.abs(amt),
      category: builderOptions.categories?.[0] ?? "shopping",
      risk: 0,
    };
    const plan = planRule(r.config, [sample]);
    const matches = plan.matchCount > 0;
    setTestResult({
      matches,
      rule: r,
      detail: matches
        ? plan.effects.map(e => e.summary).join("; ") || "matches, no action configured"
        : `does not satisfy: ${r.when}`,
    });
    toast.success(matches ? "Rule matches the test transaction" : "Rule does not match");
  };

  const categoryIcon = (cat: RuleCategory) => {
    const found = CATEGORIES.find(c => c.key === cat);
    return found ? <found.icon className="size-3.5" /> : null;
  };

  const categoryColors: Record<string, string> = {
    categorization: "bg-blue-500/10 text-blue-500 ring-blue-500/20",
    alerts: "bg-amber-500/10 text-amber-500 ring-amber-500/20",
    automation: "bg-violet-500/10 text-violet-500 ring-violet-500/20",
    controls: "bg-rose-500/10 text-rose-500 ring-rose-500/20",
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Rule Engine" title="Rules"
        description={`${stats.active} of ${stats.total} active · evaluated on every transaction`}
        right={
          <div className="hidden sm:flex items-center gap-2">
            <button onClick={() => setShowSuggestions(true)} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40">
              <Lightbulb className="size-4" /> Suggestions
            </button>
            <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
              <Plus className="size-4" /> New rule
            </button>
          </div>
        }
      />

      <div className="sm:hidden flex gap-2">
        <button onClick={() => setShowSuggestions(true)} className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold">
          <Lightbulb className="size-4" /> Suggestions
        </button>
        <button onClick={() => setShowForm(true)} className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">
          <Plus className="size-4" /> New
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Rules" value={stats.total} icon={<GitBranch className="size-4" />} tone="primary" />
        <StatCard label="Active" value={stats.active} icon={<CheckCircle2 className="size-4" />} tone="success" bar={stats.total > 0 ? stats.active / stats.total : 0} />
        <StatCard label="Categorization" value={(stats.categorization ?? 0)} icon={<Tag className="size-4" />} tone="accent" />
        <StatCard label="Alerts" value={(stats.alerts ?? 0)} icon={<AlertTriangle className="size-4" />} tone="muted" />
      </div>

      <div className="flex items-center gap-1.5 border-b border-border pb-4 overflow-x-auto">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon;
          const count = cat.key === "all" ? rules.length : (stats[cat.key] ?? 0);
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

      <FilterBar dateRange="all" onDateRangeChange={() => {}} search={search} onSearchChange={setSearch} placeholder="Search rules..." />

      <div className="space-y-3">
        {filtered.length === 0 && rules.length > 0 && (
          <div className="p-8 text-center border border-dashed border-border rounded-xl">
            <Search className="size-8 mx-auto mb-2 text-muted-foreground" />
            <p className="font-semibold">No rules match your search</p>
            <p className="text-sm text-muted-foreground">Try a different filter or search term.</p>
          </div>
        )}
        {rules.length === 0 && (
          <div className="p-12 text-center border border-dashed border-border rounded-xl">
            <GitBranch className="size-8 mx-auto mb-2 text-muted-foreground" />
            <p className="font-semibold">No rules yet</p>
            <p className="text-sm text-muted-foreground mb-4">Add IF/THEN rules to control how transactions are handled. Try our smart suggestions!</p>
            <div className="flex items-center justify-center gap-3">
              <button onClick={() => setShowSuggestions(true)} className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
                <Lightbulb className="size-4" /> Browse suggestions
              </button>
              <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40">
                <Plus className="size-4" /> Custom rule
              </button>
            </div>
          </div>
        )}
        {filtered.map(r => {
          const catColor = categoryColors[r.category] ?? categoryColors.categorization;
          return (
            <div key={r.id} className={cn("p-5 bg-card border border-border rounded-xl transition-all", r.enabled ? "" : "opacity-55")}>
              <div className="flex items-start gap-4">
                <div className={cn("size-10 rounded-xl grid place-items-center shrink-0", r.enabled ? "gradient-primary" : "bg-muted")}>
                  <GitBranch className={cn("size-4", r.enabled ? "text-primary-foreground" : "text-muted-foreground")} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1", catColor)}>
                      {categoryIcon(r.category)} {r.category}
                    </span>
                    <span className="text-[11px] text-muted-foreground">Priority #{r.priority + 1}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] uppercase tracking-widest text-primary font-bold">IF</span>
                    <span className="text-sm">{r.when}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap mt-1">
                    <span className="text-[10px] uppercase tracking-widest text-accent-foreground font-bold">THEN</span>
                    <span className="text-sm">{r.then}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <button onClick={() => setShowTest(showTest === r.id ? null : r.id)} className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                      <Beaker className="size-3" /> Test rule
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={async () => {
                    if (!(await confirm("Delete rule?", `IF ${r.when} → THEN ${r.then}`))) return;
                    deleteRule.mutate(r.id, { onSuccess: () => toast.success("Rule deleted"), onError: (e) => toast.error((e as Error).message) });
                  }} className="size-9 rounded-lg hover:bg-destructive/10 hover:text-destructive grid place-items-center text-muted-foreground" aria-label="Delete rule">
                    <Trash2 className="size-4" />
                  </button>
                  <button onClick={() => toggleRule.mutate({ id: r.id, enabled: !r.enabled })} aria-label={r.enabled ? "Disable rule" : "Enable rule"}
                    className={cn("relative w-11 h-6 rounded-full transition-colors shrink-0", r.enabled ? "bg-primary" : "bg-muted")}>
                    <span className={cn("absolute top-0.5 size-5 rounded-full bg-white transition-transform", r.enabled ? "translate-x-5" : "translate-x-0.5")} />
                  </button>
                </div>
              </div>

              {showTest === r.id && (
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-xs font-semibold mb-3 inline-flex items-center gap-1.5"><Beaker className="size-3.5" /> Test this rule</p>
                  <div className="grid sm:grid-cols-3 gap-2 mb-3">
                    <div>
                      <label className="text-[10px] text-muted-foreground font-semibold">Amount</label>
                      <input value={testAmount} onChange={e => { setTestAmount(e.target.value); setTestResult(null); }} placeholder="150"
                        className="mt-0.5 w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs outline-none focus:border-primary" />
                    </div>
                    <div>
                      <label className="text-[10px] text-muted-foreground font-semibold">Merchant</label>
                      <input value={testMerchant} onChange={e => { setTestMerchant(e.target.value); setTestResult(null); }} placeholder="Amazon"
                        className="mt-0.5 w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs outline-none focus:border-primary" />
                    </div>
                    <div className="flex items-end">
                      <button onClick={() => runTest(r)} className="w-full h-9 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5">
                        <Play className="size-3.5" /> Run test
                      </button>
                    </div>
                  </div>
                  {testResult && testResult.rule?.id === r.id && (
                    <div className={cn("flex items-center gap-2 px-3 py-2 rounded-lg text-xs", testResult.matches ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>
                      {testResult.matches ? <CheckCircle2 className="size-3.5" /> : <X className="size-3.5" />}
                      {testResult.matches
                        ? `Matches — would ${testResult.detail ?? r.then}`
                        : testResult.detail ?? "Transaction does NOT match this rule"}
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
          <div className="w-full max-w-2xl bg-card border border-border rounded-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-display">Create a rule</h2>
              <button onClick={() => setShowForm(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>

            <div className="space-y-5">
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Category</span>
                <div className="flex gap-1.5 mt-1.5">
                  {(["categorization", "alerts", "automation", "controls"] as RuleCategory[]).map(c => {
                    const Icon = CATEGORIES.find(cat => cat.key === c)!.icon;
                    return (
                      <button key={c} onClick={() => setFormCategory(c)}
                        className={cn("flex-1 flex flex-col items-center gap-1 py-2.5 rounded-lg border text-[11px] font-semibold transition-all", formCategory === c ? "bg-primary/5 border-primary text-primary" : "bg-muted border-border text-muted-foreground hover:border-primary/40")}>
                        <Icon className="size-4" />
                        {c}
                      </button>
                    );
                  })}
                </div>
              </label>

              <div>
                <p className="text-xs font-semibold text-foreground mb-2">
                  <span className="text-primary">IF</span> these conditions match
                </p>
                <ConditionRows
                  conditions={config.conditions}
                  logic={config.logic}
                  onChange={(conditions) => { setConfig(c => ({ ...c, conditions })); setPreview(null); }}
                  onLogicChange={(logic) => { setConfig(c => ({ ...c, logic })); setPreview(null); }}
                  options={builderOptions}
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-foreground mb-2">
                  <span className="text-accent-foreground">THEN</span> do this
                </p>
                <ActionRows
                  actions={config.actions}
                  onChange={(actions) => { setConfig(c => ({ ...c, actions })); setPreview(null); }}
                  options={builderOptions}
                />
              </div>

              <BuilderPreview preview={preview} onRun={runPreview} />

              <div className="px-3 py-2.5 rounded-xl bg-muted/50 border border-border">
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  <span className="text-primary font-bold">IF</span> {described.when}{" "}
                  <span className="text-accent-foreground font-bold">THEN</span> {described.then}
                </p>
              </div>

              {configErrors.length > 0 && (
                <div className="space-y-1">
                  {configErrors.map((e, i) => <p key={i} className="text-[11px] text-destructive">{e}</p>)}
                </div>
              )}

              <button onClick={submit} disabled={!valid || createRule.isPending}
                className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2">
                {createRule.isPending && <Loader2 className="size-4 animate-spin" />} Create rule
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
                <h2 className="text-lg font-bold font-display">Rule suggestions</h2>
                <p className="text-sm text-muted-foreground">Smart rules based on common patterns — one click to add</p>
              </div>
              <button onClick={() => setShowSuggestions(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {SUGGESTIONS.map(s => {
                const summary = describeRule(s.config);
                const used = rules.some(r => r.when === summary.when);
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
                        <div className="flex items-center gap-2 mt-2">
                          <span className={cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ring-1", categoryColors[s.category])}>
                            {categoryIcon(s.category)} {s.category}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 px-3 py-2 rounded-lg bg-muted border border-border">
                      <p className="text-[10px] leading-relaxed text-muted-foreground">
                        <span className="text-primary font-bold">IF</span> {summary.when} <span className="text-accent-foreground font-bold">THEN</span> {summary.then}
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
