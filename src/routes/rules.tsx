import { createFileRoute } from "@tanstack/react-router";
import { useRemoteRules, useToggleRule, useCreateRule, useDeleteRule, useTransactions, type RemoteRule } from "@/lib/data-service";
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

type ConditionField = "amount" | "merchant" | "category" | "date" | "risk_score" | "account";
type ConditionOp = "gt" | "lt" | "eq" | "contains" | "starts_with" | "between" | "gte" | "lte";

type Condition = {
  field: ConditionField;
  op: ConditionOp;
  value: string;
  value2?: string;
};

type RuleWithMeta = {
  id: string;
  when: string;
  then: string;
  enabled: boolean;
  category: RuleCategory;
  priority: number;
  conditions: Condition[];
  logic: "and" | "or";
};

const CATEGORIES: { key: RuleCategory; label: string; icon: typeof Tag }[] = [
  { key: "all", label: "All Rules", icon: Layers },
  { key: "categorization", label: "Categorization", icon: Tag },
  { key: "alerts", label: "Alerts", icon: AlertTriangle },
  { key: "automation", label: "Automation", icon: Settings2 },
  { key: "controls", label: "Controls", icon: Shield },
];

const FIELDS: { key: ConditionField; label: string }[] = [
  { key: "amount", label: "Amount" },
  { key: "merchant", label: "Merchant" },
  { key: "category", label: "Category" },
  { key: "date", label: "Date" },
  { key: "risk_score", label: "Risk score" },
  { key: "account", label: "Account" },
];

const OPS: Record<ConditionField, { key: ConditionOp; label: string }[]> = {
  amount: [
    { key: "gt", label: "Greater than" },
    { key: "lt", label: "Less than" },
    { key: "gte", label: "≥" },
    { key: "lte", label: "≤" },
    { key: "between", label: "Between" },
  ],
  merchant: [
    { key: "eq", label: "Is" },
    { key: "contains", label: "Contains" },
    { key: "starts_with", label: "Starts with" },
  ],
  category: [
    { key: "eq", label: "Is" },
    { key: "contains", label: "Contains" },
  ],
  date: [
    { key: "gt", label: "After" },
    { key: "lt", label: "Before" },
    { key: "between", label: "Between" },
  ],
  risk_score: [
    { key: "gt", label: "Greater than" },
    { key: "lt", label: "Less than" },
    { key: "gte", label: "≥" },
    { key: "lte", label: "≤" },
  ],
  account: [
    { key: "eq", label: "Is" },
    { key: "contains", label: "Contains" },
  ],
};

const SUGGESTIONS = [
  { label: "Large grocery spender", description: "Flag transactions over $200 at grocery stores", category: "alerts" as RuleCategory, when: "amount > 200 AND category = groceries", then: "Flag for review and send alert" },
  { label: "Subscription catcher", description: "Detect recurring charges from known merchants", category: "categorization" as RuleCategory, when: "merchant contains monthly OR merchant contains subscription", then: "Categorize as subscription and tag as recurring" },
  { label: "High-risk blocker", description: "Block transactions with risk score over 80", category: "controls" as RuleCategory, when: "risk_score > 80", then: "Block transaction and notify security team" },
  { label: "Salary auto-sort", description: "Auto-categorize incoming salary", category: "categorization" as RuleCategory, when: "category = salary AND amount > 1000", then: "Tag as income and alert: funds received" },
  { label: "Weekend spender alert", description: "Alert on large weekend purchases", category: "alerts" as RuleCategory, when: "amount > 500 AND date between Fri 6PM and Mon 6AM", then: "Send weekend spending alert" },
  { label: "Rent guard", description: "Protect rent money from accidental spending", category: "controls" as RuleCategory, when: "merchant contains rent OR merchant contains landlord", then: "Require 2FA confirmation" },
  { label: "Coffee budget", description: "Track all coffee shop spending", category: "categorization" as RuleCategory, when: "merchant contains Starbucks OR merchant contains Costa OR merchant contains Blue Bottle", then: "Categorize as dining/coffee and track monthly total" },
  { label: "Auto-save roundups", description: "Round up every purchase and save difference", category: "automation" as RuleCategory, when: "amount > 0", then: "Round up to nearest dollar and transfer to savings" },
];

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
  const [testResult, setTestResult] = useState<{ matches: boolean; rule?: RemoteRule } | null>(null);

  const [form, setForm] = useState({
    when: "", then: "", category: "categorization" as RuleCategory,
    conditions: [{ field: "amount" as ConditionField, op: "gt" as ConditionOp, value: "", value2: "" }],
    logic: "and" as "and" | "or",
  });

  const valid = form.conditions.some(c => c.value.trim());

  const enhanced = useMemo((): RuleWithMeta[] => {
    return rules.map((r, i) => {
      let category: RuleCategory = "categorization";
      const wt = r.when.toLowerCase();
      const th = r.then.toLowerCase();
      if (th.includes("alert") || th.includes("notify") || th.includes("flag")) category = "alerts";
      else if (th.includes("transfer") || th.includes("move") || th.includes("save") || th.includes("invest") || th.includes("schedule")) category = "automation";
      else if (th.includes("block") || th.includes("2fa") || th.includes("confirm") || th.includes("require")) category = "controls";
      return {
        ...r, category, priority: i,
        conditions: [{ field: "amount" as ConditionField, op: "gt" as ConditionOp, value: r.when }],
        logic: "and" as "and" | "or",
      };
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

  const addCondition = () => {
    setForm(prev => ({ ...prev, conditions: [...prev.conditions, { field: "amount" as ConditionField, op: "gt" as ConditionOp, value: "", value2: "" }] }));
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
    const whenStr = form.conditions.map(c => `${c.field} ${c.op} ${c.value}${c.op === "between" && c.value2 ? ` ${c.value2}` : ""}`).join(` ${form.logic} `);
    const thenStr = "Apply rule action";
    createRule.mutate(
      { when: whenStr, then: thenStr },
      {
        onSuccess: () => {
          toast.success("Rule created");
          setForm({ when: "", then: "", category: "categorization", conditions: [{ field: "amount" as ConditionField, op: "gt" as ConditionOp, value: "", value2: "" }], logic: "and" });
          setShowForm(false);
        },
        onError: (e) => toast.error(`Could not create rule: ${(e as Error).message}`),
      },
    );
  };

  const applySuggestion = useCallback((s: typeof SUGGESTIONS[0]) => {
    createRule.mutate(
      { when: s.when, then: s.then },
      {
        onSuccess: () => {
          toast.success(`"${s.label}" rule created`);
          setShowSuggestions(false);
        },
        onError: (e) => toast.error((e as Error).message),
      },
    );
  }, [createRule]);

  const runTest = (r: RemoteRule) => {
    const amt = parseFloat(testAmount);
    if (isNaN(amt)) { toast.error("Enter a valid test amount"); return; }
    const merchant = testMerchant.toLowerCase();
    const when = r.when.toLowerCase();

    let matches = false;
    if (when.includes(">") && amt > parseFloat(when.split(">")[1]?.trim() ?? "0")) matches = true;
    else if (when.includes("contains") && merchant.includes(when.split("contains")[1]?.trim()?.replace(/'/g, "") ?? "")) matches = true;
    else if (when.includes("=") && merchant.includes(when.split("=")[1]?.trim() ?? "")) matches = true;

    setTestResult({ matches, rule: r });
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
                        ? `Transaction matches — action "${r.then}" would execute`
                        : "Transaction does NOT match this rule"}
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
              <h2 className="text-lg font-bold font-display">Create advanced rule</h2>
              <button onClick={() => setShowForm(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>

            <div className="space-y-5">
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Category</span>
                <div className="flex gap-1.5 mt-1.5">
                  {(["categorization", "alerts", "automation", "controls"] as RuleCategory[]).map(c => {
                    const Icon = CATEGORIES.find(cat => cat.key === c)!.icon;
                    return (
                      <button key={c} onClick={() => setForm({ ...form, category: c })}
                        className={cn("flex-1 flex flex-col items-center gap-1 py-2.5 rounded-lg border text-[11px] font-semibold transition-all", form.category === c ? "bg-primary/5 border-primary text-primary" : "bg-muted border-border text-muted-foreground hover:border-primary/40")}>
                        <Icon className="size-4" />
                        {c}
                      </button>
                    );
                  })}
                </div>
              </label>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-foreground">Conditions</span>
                  <button onClick={addCondition} className="text-[11px] text-primary font-semibold hover:underline">+ Add condition</button>
                </div>

                <div className="space-y-2">
                  {form.conditions.map((cond, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-muted/30 border border-border">
                      <div className="flex flex-col gap-1.5 flex-1">
                        <div className="flex items-center gap-1.5">
                          <select value={cond.field} onChange={e => updateCondition(i, { field: e.target.value as ConditionField, op: "gt" as ConditionOp, value: "" })}
                            className="flex-1 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary appearance-none">
                            {FIELDS.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}
                          </select>
                          <span className="text-[10px] text-muted-foreground font-semibold uppercase">{i > 0 ? form.logic : ""}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <select value={cond.op} onChange={e => updateCondition(i, { op: e.target.value as ConditionOp })}
                            className="flex-1 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary appearance-none">
                            {OPS[cond.field].map(o => <option key={o.key} value={o.key}>{o.label}</option>)}
                          </select>
                          <input value={cond.value} onChange={e => updateCondition(i, { value: e.target.value })} placeholder="Value"
                            className="flex-1 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary" />
                          {cond.op === "between" && (
                            <input value={cond.value2 ?? ""} onChange={e => updateCondition(i, { value2: e.target.value })} placeholder="and"
                              className="flex-1 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary" />
                          )}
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
                const used = rules.some(r => r.when === s.when);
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
                        <span className="text-primary font-bold">IF</span> {s.when} <span className="text-accent-foreground font-bold">THEN</span> {s.then}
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
