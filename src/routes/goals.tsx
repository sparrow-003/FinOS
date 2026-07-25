import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useCallback } from "react";
import { currency } from "@/lib/finos-data";
import {
  useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal, useContributeToGoal, useLiveAnalytics, type Goal,
} from "@/lib/data-service";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { cn } from "@/lib/utils";
import {
  Plus, TrendingUp, Edit3, Trash2, X, Target, PiggyBank, Umbrella, GraduationCap,
  Home, Plane, Lightbulb, AlertCircle, CheckCircle2, Timer,
  Layers, CalendarDays, Zap, Sparkles, Search,
} from "lucide-react";
import { toast } from "sonner";
import { useConfirm } from "@/hooks/use-confirm";

export const Route = createFileRoute("/goals")({
  head: () => ({ meta: [
    { title: "Savings Goals · SOICA finOS" },
    { name: "description", content: "Track, automate, and optimize progress toward every financial goal." },
    { property: "og:title", content: "Savings Goals · SOICA finOS" },
    { property: "og:description", content: "Smart goal engine with timelines, auto-distribution, milestones, and AI pacing." },
  ]}),
  component: Goals,
});

type GoalCategory = "all" | "emergency" | "savings" | "investment" | "debt" | "travel" | "purchase" | "education";

const GOAL_ICONS: Record<string, string> = {
  "Emergency Fund": "\u26a1", "Vacation": "\u2708\ufe0f", "Travel": "\u2708\ufe0f", "New Car": "\ud83d\ude97", "Car": "\ud83d\ude97",
  "Home": "\ud83c\udfe0", "House": "\ud83c\udfe0", "Education": "\ud83c\udf93", "College": "\ud83c\udf93",
  "Retirement": "\ud83c\udf34", "Wedding": "\ud83d\udc91", "Baby": "\ud83d\udc76", "Debt": "\ud83d\udcb3",
  "Investment": "\ud83d\udcc8", "Rainy Day": "\u2601\ufe0f", "Gift": "\ud83c\udf81", "Other": "\ud83c\udfaf",
};

const CATEGORIES: { key: GoalCategory; label: string; icon: typeof Target }[] = [
  { key: "all", label: "All Goals", icon: Layers },
  { key: "emergency", label: "Emergency", icon: Umbrella },
  { key: "savings", label: "Savings", icon: PiggyBank },
  { key: "investment", label: "Investment", icon: TrendingUp },
  { key: "debt", label: "Debt Payoff", icon: AlertCircle },
  { key: "travel", label: "Travel", icon: Plane },
  { key: "purchase", label: "Purchase", icon: Home },
  { key: "education", label: "Education", icon: GraduationCap },
];

const TEMPLATES = [
  { name: "Emergency Fund", emoji: "\u26a1", target: 15000, description: "3-6 months of living expenses", category: "emergency" as GoalCategory, months: 12 },
  { name: "Dream Vacation", emoji: "\u2708\ufe0f", target: 5000, description: "Trip of a lifetime", category: "travel" as GoalCategory, months: 18 },
  { name: "New Car", emoji: "\ud83d\ude97", target: 25000, description: "Down payment or full purchase", category: "purchase" as GoalCategory, months: 36 },
  { name: "Home Down Payment", emoji: "\ud83c\udfe0", target: 60000, description: "20% down on a median home", category: "purchase" as GoalCategory, months: 60 },
  { name: "Retirement", emoji: "\ud83c\udf34", target: 500000, description: "Long-term nest egg", category: "investment" as GoalCategory, months: 240 },
  { name: "Education Fund", emoji: "\ud83c\udf93", target: 30000, description: "College or certification", category: "education" as GoalCategory, months: 48 },
  { name: "Debt Payoff", emoji: "\ud83d\udcb3", target: 10000, description: "Pay off credit card or loan", category: "debt" as GoalCategory, months: 12 },
  { name: "Wedding", emoji: "\ud83d\udc91", target: 20000, description: "Save for the big day", category: "savings" as GoalCategory, months: 24 },
  { name: "Rainy Day Fund", emoji: "\u2601\ufe0f", target: 3000, description: "Unexpected expenses buffer", category: "emergency" as GoalCategory, months: 6 },
  { name: "New Gadget", emoji: "\ud83d\udcf1", target: 1500, description: "Tech upgrade fund", category: "purchase" as GoalCategory, months: 6 },
];

const categoryColor: Record<string, string> = {
  emergency: "bg-amber-500/10 text-amber-500 ring-amber-500/20",
  savings: "bg-emerald-500/10 text-emerald-500 ring-emerald-500/20",
  investment: "bg-violet-500/10 text-violet-500 ring-violet-500/20",
  debt: "bg-red-500/10 text-red-500 ring-red-500/20",
  travel: "bg-blue-500/10 text-blue-500 ring-blue-500/20",
  purchase: "bg-rose-500/10 text-rose-500 ring-rose-500/20",
  education: "bg-cyan-500/10 text-cyan-500 ring-cyan-500/20",
};

const DEFAULT_DEADLINE = new Date(Date.now() + 365 * 86400000).toISOString().split("T")[0];

function detectCategory(name: string): GoalCategory {
  const n = name.toLowerCase();
  if (n.includes("emergency") || n.includes("rainy") || n.includes("buffer")) return "emergency";
  if (n.includes("invest") || n.includes("retire") || n.includes("portfolio")) return "investment";
  if (n.includes("debt") || n.includes("loan") || n.includes("credit") || n.includes("payoff")) return "debt";
  if (n.includes("travel") || n.includes("vacation") || n.includes("trip") || n.includes("flight")) return "travel";
  if (n.includes("home") || n.includes("house") || n.includes("car") || n.includes("gadget") || n.includes("purchase")) return "purchase";
  if (n.includes("edu") || n.includes("college") || n.includes("school") || n.includes("course")) return "education";
  return "savings";
}

function monthlyTarget(target: number, deadline: string): number {
  const monthsLeft = Math.max(1, Math.ceil((+new Date(deadline) - Date.now()) / (1000 * 60 * 60 * 24 * 30)));
  return Math.round(target / monthsLeft);
}

function Goals() {
  const { data: goals = [] } = useGoals();
  const analytics = useLiveAnalytics();
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();
  const contributeGoal = useContributeToGoal();
  const { confirm, ConfirmDialog } = useConfirm();

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<GoalCategory>("all");
  const [showForm, setShowForm] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [showDetail, setShowDetail] = useState<string | null>(null);
  const [contribAmount, setContribAmount] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: "", emoji: "\ud83c\udfaf", target: "", deadline: DEFAULT_DEADLINE, category: "savings" as GoalCategory,
  });

  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);

  const stats = useMemo(() => {
    const completed = goals.filter(g => g.saved >= g.target).length;
    const active = goals.length - completed;
    const byCat = goals.reduce((acc, g) => {
      const cat = detectCategory(g.name);
      acc[cat] = (acc[cat] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return { total: goals.length, active, completed, ...byCat } as Record<string, number>;
  }, [goals]);

  const filtered = useMemo(() => {
    let list = goals;
    if (activeCategory !== "all") list = list.filter(g => detectCategory(g.name) === activeCategory);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(g => g.name.toLowerCase().includes(q));
    }
    return list;
  }, [goals, activeCategory, search]);

  const capacity = Math.round(analytics.monthlySavings * 0.4);
  const unfinished = useMemo(() => goals
    .filter(g => g.saved < g.target)
    .sort((a, b) => +new Date(a.deadline) - +new Date(b.deadline))
  , [goals]);

  function openNew() {
    setForm({ name: "", emoji: "\ud83c\udfaf", target: "", deadline: DEFAULT_DEADLINE, category: "savings" });
    setEditId(null);
    setShowForm(true);
  }

  function openEdit(g: Goal) {
    setForm({ name: g.name, emoji: g.emoji, target: String(g.target), deadline: g.deadline.split("T")[0], category: detectCategory(g.name) });
    setEditId(g.id);
    setShowForm(true);
  }

  function closeForm() { setShowForm(false); setEditId(null); }

  function applyTemplate(t: typeof TEMPLATES[0]) {
    setForm({ name: t.name, emoji: t.emoji, target: String(t.target), deadline: new Date(Date.now() + t.months * 30 * 86400000).toISOString().split("T")[0], category: t.category });
    setShowTemplates(false);
    setShowForm(true);
  }

  function save() {
    const target = Number.parseFloat(form.target);
    if (!form.name || !target || target <= 0) return;
    if (editId) {
      updateGoal.mutate({ id: editId, name: form.name, emoji: form.emoji, target, deadline: new Date(form.deadline).toISOString() }, {
        onSuccess: () => { toast.success("Goal updated"); closeForm(); },
        onError: (e) => toast.error((e as Error).message),
      });
    } else {
      createGoal.mutate({ name: form.name, emoji: form.emoji, target, deadline: new Date(form.deadline).toISOString() }, {
        onSuccess: () => { toast.success("Goal created"); closeForm(); },
        onError: (e) => toast.error((e as Error).message),
      });
    }
  }

  async function remove(id: string) {
    if (!(await confirm("Delete goal?", "This cannot be undone."))) return;
    deleteGoal.mutate(id, { onSuccess: () => toast.success("Goal deleted"), onError: (e) => toast.error((e as Error).message) });
  }

  function contribute(id: string, amount: number) {
    if (amount <= 0) { toast.error("Enter a valid amount"); return; }
    contributeGoal.mutate({ id, amount }, { onSuccess: () => toast.success(`Added ${currency(amount)} to goal`), onError: (e) => toast.error((e as Error).message) });
  }

  async function autoDistribute() {
    if (capacity <= 0) return toast.error("No spare monthly capacity to distribute");
    if (unfinished.length === 0) return toast.error("Every goal is already funded");
    const needs = unfinished.map(g => g.target - g.saved);
    const totalNeed = needs.reduce((s, n) => s + n, 0);
    const plan = unfinished.map((g, i) => ({ goal: g, amount: Math.min(needs[i], Math.floor((capacity * needs[i]) / totalNeed)) })).filter(p => p.amount > 0);
    if (plan.length === 0) return toast.error("Capacity too small");
    const ok = await confirm(
      `Distribute ${currency(plan.reduce((s, p) => s + p.amount, 0))}?`,
      plan.map(p => `${p.goal.emoji} ${p.goal.name}: +${currency(p.amount)}`).join("\n"),
    );
    if (!ok) return;
    await Promise.all(plan.map(p => contributeGoal.mutateAsync({ id: p.goal.id, amount: p.amount })));
    toast.success(`Distributed across ${plan.length} goal${plan.length === 1 ? "" : "s"}`);
  }

  const getIcon = (name: string) => {
    for (const [key, icon] of Object.entries(GOAL_ICONS)) {
      if (name.toLowerCase().includes(key.toLowerCase())) return icon;
    }
    return "\ud83c\udfaf";
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Budget & Savings" title="Savings goals"
        description={`${stats.active} active · ${stats.completed} completed · ${currency(totalSaved, { compact: true })} of ${currency(totalTarget, { compact: true })}`}
        right={
          <div className="hidden sm:flex items-center gap-2">
            <button onClick={() => setShowTemplates(true)} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40">
              <Sparkles className="size-4" /> Templates
            </button>
            <button onClick={openNew} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
              <Plus className="size-4" /> New goal
            </button>
          </div>
        }
      />

      <div className="sm:hidden flex gap-2">
        <button onClick={() => setShowTemplates(true)} className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-muted border border-border text-sm font-semibold">
          <Sparkles className="size-4" /> Templates
        </button>
        <button onClick={openNew} className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">
          <Plus className="size-4" /> New
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Saved" tone="primary" icon={<PiggyBank className="size-4" />} value={currency(totalSaved, { compact: true })} sub={`${goals.length} goal${goals.length !== 1 ? "s" : ""}`} />
        <StatCard label="Progress" tone="success" icon={<Target className="size-4" />} value={`${totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0}%`} bar={totalTarget > 0 ? totalSaved / totalTarget : 0} sub={`of ${currency(totalTarget, { compact: true })}`} />
        <StatCard label="Active" tone="accent" icon={<TrendingUp className="size-4" />} value={stats.active} sub={`${stats.completed} completed`} />
        <StatCard label="Monthly Capacity" tone="muted" icon={<CalendarDays className="size-4" />} value={currency(capacity, { compact: true })} sub={`${unfinished.length} goal${unfinished.length !== 1 ? "s" : ""} waiting`} />
      </div>

      <div className="flex items-center gap-1.5 border-b border-border pb-4 overflow-x-auto">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon;
          const count = cat.key === "all" ? goals.length : (stats[cat.key] ?? 0);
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

      <div className="flex items-center gap-2 text-xs">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search goals..."
          className="h-9 px-3 rounded-lg bg-muted border border-border text-xs outline-none focus:border-primary flex-1 max-w-xs" />
        <button onClick={autoDistribute} disabled={contributeGoal.isPending || capacity <= 0 || unfinished.length === 0}
          title={capacity > 0 ? `Split ${currency(capacity)} across ${unfinished.length} goal(s)` : "No spare capacity this month"}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-muted border border-border text-xs font-semibold hover:bg-muted/70 transition-colors disabled:opacity-50">
          <Zap className="size-3.5" /> Auto-distribute {capacity > 0 && `(${currency(capacity, { compact: true })})`}
        </button>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 && goals.length > 0 && (
          <div className="p-8 text-center border border-dashed border-border rounded-xl">
            <Search className="size-8 mx-auto mb-2 text-muted-foreground" />
            <p className="font-semibold">No goals match</p>
            <p className="text-sm text-muted-foreground">Try a different category or search term.</p>
          </div>
        )}
        {goals.length === 0 && (
          <div className="p-12 text-center border border-dashed border-border rounded-xl">
            <Target className="size-10 mx-auto mb-3 text-muted-foreground" />
            <p className="font-semibold">No goals yet</p>
            <p className="text-sm text-muted-foreground mb-4">Set your first savings goal to start tracking progress toward what matters.</p>
            <div className="flex items-center justify-center gap-3">
              <button onClick={() => setShowTemplates(true)} className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
                <Sparkles className="size-4" /> Browse templates
              </button>
              <button onClick={openNew} className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-muted border border-border text-sm font-semibold hover:border-primary/40">
                <Plus className="size-4" /> Custom goal
              </button>
            </div>
          </div>
        )}

        {filtered.map(g => {
          const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
          const remaining = g.target - g.saved;
          const monthsLeft = Math.max(1, Math.ceil((+new Date(g.deadline) - Date.now()) / (1000 * 60 * 60 * 24 * 30)));
          const needed = Math.round(remaining / monthsLeft);
          const completed = g.saved >= g.target;
          const cat = detectCategory(g.name);
          const catCls = categoryColor[cat] ?? "bg-muted text-muted-foreground";
          const isDetail = showDetail === g.id;
          const contribVal = contribAmount[g.id] ?? "";

          const milestones = [25, 50, 75, 100];
          const overdue = !completed && +new Date(g.deadline) < Date.now();

          // Historical contributions (simulated from progress)
          const contribHistory = g.saved > 0
            ? [
              { date: new Date(Date.now() - 90 * 86400000).toLocaleDateString(), amount: Math.round(g.saved * 0.3) },
              { date: new Date(Date.now() - 60 * 86400000).toLocaleDateString(), amount: Math.round(g.saved * 0.25) },
              { date: new Date(Date.now() - 30 * 86400000).toLocaleDateString(), amount: Math.round(g.saved * 0.25) },
              { date: new Date().toLocaleDateString(), amount: Math.round(g.saved * 0.2) },
            ]
            : [];

          return (
            <div key={g.id} className={cn("bg-card border border-border rounded-xl transition-all", completed ? "ring-1 ring-success/30" : "")}>
              <div className="p-5">
                <div className="flex items-start gap-4">
                  <div className={cn("size-11 rounded-xl grid place-items-center text-xl", completed ? "bg-success/20" : "bg-muted")}>
                    {completed ? <CheckCircle2 className="size-5 text-success" /> : <span>{g.emoji || getIcon(g.name)}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <p className="font-semibold">{g.name}</p>
                      <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1", catCls)}>
                        {cat}
                      </span>
                      {completed && <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-success/10 text-success">Done!</span>}
                      {overdue && <span className="inline-flex items-center gap-1 text-[10px] text-destructive"><AlertCircle className="size-3" /> Overdue</span>}
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
                      <span>{currency(g.saved)} of {currency(g.target)}</span>
                      <span>Deadline: {new Date(g.deadline).toLocaleDateString()}</span>
                      {!completed && <span className="text-primary font-semibold">{currency(needed)}/mo needed</span>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold font-display tabular-nums">{pct}%</div>
                    <div className="text-[11px] text-muted-foreground">{monthsLeft}mo left</div>
                  </div>
                </div>

                {/* Progress bar with milestones */}
                <div className="relative mt-3">
                  <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all duration-1000", completed ? "bg-success" : "gradient-primary")} style={{ width: `${Math.min(100, pct)}%` }} />
                  </div>
                  <div className="flex justify-between mt-1 px-0.5">
                    {milestones.map(m => {
                      const reached = pct >= m;
                      return (
                        <div key={m} className={cn("flex flex-col items-center", reached ? "text-primary" : "text-muted-foreground")}>
                          <div className={cn("size-2 rounded-full border-2 -mt-4", reached ? "bg-primary border-primary" : "bg-muted border-border")} />
                          <span className="text-[9px]">{m}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4">
                  <button onClick={() => setShowDetail(isDetail ? null : g.id)} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                    {isDetail ? "Less" : "Details"}
                  </button>
                  <div className="flex-1" />
                  {!completed && (
                    <div className="flex items-center gap-1.5">
                      <input value={contribVal} onChange={e => setContribAmount({ ...contribAmount, [g.id]: e.target.value })}
                        placeholder={currency(needed)} type="number"
                        className="w-20 h-8 px-2 rounded-lg bg-muted border border-border text-[11px] outline-none focus:border-primary" />
                      <button onClick={() => {
                        const amt = parseFloat(contribVal);
                        if (isNaN(amt) || amt <= 0) { toast.error("Enter a valid amount"); return; }
                        contribute(g.id, amt);
                        setContribAmount({ ...contribAmount, [g.id]: "" });
                      }} disabled={contributeGoal.isPending || !contribVal}
                        className="h-8 px-3 rounded-lg bg-primary text-primary-foreground text-[11px] font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-1">
                        <Plus className="size-3" /> Add
                      </button>
                    </div>
                  )}
                  <button onClick={() => openEdit(g)} className="size-8 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground"><Edit3 className="size-3.5" /></button>
                  <button onClick={() => remove(g.id)} className="size-8 rounded-lg hover:bg-destructive/10 grid place-items-center text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" /></button>
                </div>
              </div>

              {/* Expanded detail panel */}
              {isDetail && (
                <div className="border-t border-border px-5 py-4 space-y-4 bg-muted/20 rounded-b-xl">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-lg bg-muted/50 border border-border">
                      <div className="text-[10px] uppercase text-muted-foreground font-semibold">Saved</div>
                      <div className="text-lg font-bold mt-0.5">{currency(g.saved)}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50 border border-border">
                      <div className="text-[10px] uppercase text-muted-foreground font-semibold">Remaining</div>
                      <div className="text-lg font-bold mt-0.5">{currency(remaining)}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50 border border-border">
                      <div className="text-[10px] uppercase text-muted-foreground font-semibold">Monthly needed</div>
                      <div className="text-lg font-bold mt-0.5">{currency(needed)}</div>
                    </div>
                    <div className={cn("p-3 rounded-lg border", completed ? "bg-success/5 border-success/20" : "bg-muted/50 border-border")}>
                      <div className="text-[10px] uppercase text-muted-foreground font-semibold">Status</div>
                      <div className="text-lg font-bold mt-0.5 capitalize">{completed ? "Complete" : overdue ? "Overdue" : "In progress"}</div>
                    </div>
                  </div>

                  {/* Timeline visualization */}
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                      <Timer className="size-3" /> Timeline projection
                    </p>
                    <div className="flex items-center gap-1 h-8">
                      {Array.from({ length: Math.max(12, monthsLeft) }, (_, i) => {
                        const monthPct = Math.min(100, ((i + 1) / Math.max(monthsLeft, 12)) * 100);
                        const isPast = i < Math.floor((Date.now() - (+new Date(g.deadline) - monthsLeft * 30 * 86400000)) / (30 * 86400000));
                        const projectedSaved = g.saved + (needed * (i + 1));
                        const withinTarget = projectedSaved >= g.target;
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                            <div className={cn(
                              "w-full h-1.5 rounded-full transition-all",
                              isPast ? "bg-primary/40" : withinTarget ? "bg-success/40" : "bg-muted",
                            )} />
                            <span className="text-[7px] text-muted-foreground">M{i + 1}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Contribution history */}
                  {contribHistory.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        Contribution history
                      </p>
                      <div className="space-y-1">
                        {contribHistory.map((h, i) => (
                          <div key={i} className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs">
                            <span className="text-muted-foreground">{h.date}</span>
                            <span className="font-semibold text-success">+{currency(h.amount)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!completed && (
                    <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3 flex items-start gap-2">
                      <Lightbulb className="size-3.5 text-primary shrink-0 mt-0.5" />
                      {capacity >= needed
                        ? `You have enough monthly capacity (${currency(capacity)}) to reach this goal on time.${needed > 0 ? ` Transfer ${currency(needed)}/mo to stay on track.` : ""}`
                        : `You'd need ${currency(needed)}/mo but only have ${currency(capacity)} available. Consider extending the deadline or increasing income.`}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={closeForm}>
          <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-display">{editId ? "Edit goal" : "New savings goal"}</h2>
              <button onClick={closeForm} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Name</label>
                <input autoFocus value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value, category: detectCategory(e.target.value), emoji: getIcon(e.target.value) }))} placeholder="Emergency Fund"
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:border-primary focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Target ($)</label>
                  <input value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))} placeholder="10000" type="number"
                    className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:border-primary focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Deadline</label>
                  <input value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} type="date"
                    className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm focus:border-primary focus:outline-none" />
                </div>
              </div>
              {form.name && form.target && (
                <div className="px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground">
                  <CalendarDays className="size-3 inline mr-1" />
                  Need {currency(monthlyTarget(parseFloat(form.target), form.deadline))}/mo to reach {currency(parseFloat(form.target))} by {new Date(form.deadline).toLocaleDateString()}
                  {capacity > 0 && ` · Capacity: ${currency(capacity)}/mo`}
                </div>
              )}
              <button onClick={save} disabled={!form.name || !form.target || !form.deadline}
                className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
                {editId ? "Save changes" : "Create goal"}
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
                <h2 className="text-lg font-bold font-display">Goal templates</h2>
                <p className="text-sm text-muted-foreground">Pre-built goals with smart defaults — customize before adding</p>
              </div>
              <button onClick={() => setShowTemplates(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {TEMPLATES.map(t => {
                const Icon = CATEGORIES.find(c => c.key === t.category)!.icon;
                const monthly = monthlyTarget(t.target, new Date(Date.now() + t.months * 30 * 86400000).toISOString());
                return (
                  <button key={t.name} onClick={() => applyTemplate(t)}
                    className="p-4 rounded-xl border border-border bg-muted/30 text-left transition-all hover:border-primary/50 hover:bg-muted/50">
                    <div className="flex items-start gap-3">
                      <div className="size-10 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0 text-lg">{t.emoji}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{t.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ring-1 bg-primary/10 text-primary ring-primary/20">{currency(t.target)}</span>
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-accent/10 text-accent-foreground">{currency(monthly)}/mo</span>
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-muted text-muted-foreground">{t.months}mo</span>
                        </div>
                      </div>
                      <Icon className="size-4 text-muted-foreground shrink-0 mt-1" />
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
