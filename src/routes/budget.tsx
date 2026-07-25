import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useCallback, type ReactNode } from "react";
import { useLiveAnalytics, useRemoteBudgets, useTransactions } from "@/lib/data-service";
import { currency, categoryColor, type Category } from "@/lib/finos-data";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { cn } from "@/lib/utils";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  PiggyBank, Target, AlertTriangle, CheckCircle2,
  MousePointer2, Filter, Search, X, Clock, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { useDebounce } from "@/hooks/use-debounce";
import { useConfirm } from "@/hooks/use-confirm";
import { FilterBar } from "@/components/filter-bar";

export const Route = createFileRoute("/budget")({
  head: () => ({ meta: [
    { title: "Budget Planner · SOICA finOS" },
    { name: "description", content: "AI-created budgets, tracked live against real spending." },
    { property: "og:title", content: "Budget Planner · SOICA finOS" },
    { property: "og:description", content: "Set, track and adjust category budgets." },
  ]}),
  component: Budget,
});

type DetailKind = "totalBudget" | "spentMonth" | "remaining" | "afterIncome";

function Budget() {
  const { data: budgets = [] } = useRemoteBudgets();
  const { data: txs = [] } = useTransactions();
  const analytics = useLiveAnalytics();
  const spent = analytics.spendByCategory;
  const totalBudget = budgets.reduce((s, b) => s + b.monthly, 0);
  const totalSpent = spent.reduce((s, x) => s + x.amount, 0);
  const income = analytics.monthlyIncome;
  const [detail, setDetail] = useState<DetailKind | null>(null);
  const { confirm, ConfirmDialog } = useConfirm();

  const openDetail = useCallback((kind: DetailKind) => setDetail(kind), []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Budget & Savings" title="Budget planner" description="AI creates budgets from your history; you tweak and track." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <CardBtn kind="totalBudget" label="Total Budget" value={currency(totalBudget, { compact: true })} tone="primary" icon={<Target className="size-5" />} open={openDetail} />
        <CardBtn kind="spentMonth" label="Spent This Month" value={currency(totalSpent, { compact: true })} tone="accent" bar={Math.min(1, totalSpent / totalBudget)} open={openDetail} />
        <CardBtn kind="remaining" label="Remaining" value={currency(Math.max(0, totalBudget - totalSpent), { compact: true })} tone="success" open={openDetail} />
        <CardBtn kind="afterIncome" label="After Income" value={currency(income - totalSpent, { compact: true })} tone="muted" icon={<PiggyBank className="size-5" />} sub="Available to save" open={openDetail} />
      </div>

      <div className="space-y-3">
        {budgets.map(b => {
          const s = spent.find(x => x.category === b.category)?.amount ?? 0;
          const pct = (s / b.monthly) * 100;
          const over = pct > 100;
          const near = pct > 80 && !over;
          const color = categoryColor(b.category as Category);
          return (
            <div key={b.category} className="p-5 bg-card border border-border rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-lg text-lg grid place-items-center" style={{ background: `${color}20` }}>{b.icon ?? "💰"}</div>
                  <div>
                    <p className="font-semibold capitalize">{b.category}</p>
                    <p className="text-xs text-muted-foreground">{currency(s)} of {currency(b.monthly)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {over && <span className="inline-flex items-center gap-1 text-xs text-destructive"><AlertTriangle className="size-3" /> Over</span>}
                  {near && <span className="inline-flex items-center gap-1 text-xs text-accent-foreground"><AlertTriangle className="size-3" /> Near limit</span>}
                  {!over && !near && <span className="inline-flex items-center gap-1 text-xs text-success"><CheckCircle2 className="size-3" /> On track</span>}
                  <span className="text-sm font-bold tabular-nums w-14 text-right">{Math.round(pct)}%</span>
                </div>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, pct)}%`, background: over ? "hsl(var(--destructive))" : color }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <p className="text-xs uppercase tracking-widest text-primary font-semibold">AI budget suggestion</p>
        <p className="mt-2 text-sm">Based on your last 3 months, a healthier split would be <span className="font-bold">50% needs / 30% wants / 20% savings</span>. That means moving <span className="font-bold">{currency(Math.round(analytics.monthlyExpenses * 0.05))}/mo</span> from dining and shopping into your Emergency Fund.</p>
        <button onClick={async () => { const ok = await confirm("Apply budget suggestion?", "This will update your budget allocations."); if (!ok) return; }} className="mt-4 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90">Apply suggestion</button>
      </div>

      <TotalBudgetSheet open={detail === "totalBudget"} onClose={() => setDetail(null)} budgets={budgets} totalBudget={totalBudget} spent={spent} totalSpent={totalSpent} txs={txs} />
      <SpentMonthSheet open={detail === "spentMonth"} onClose={() => setDetail(null)} budgets={budgets} totalBudget={totalBudget} spent={spent} totalSpent={totalSpent} txs={txs} />
      <RemainingSheet open={detail === "remaining"} onClose={() => setDetail(null)} budgets={budgets} totalBudget={totalBudget} spent={spent} totalSpent={totalSpent} txs={txs} />
      <AfterIncomeSheet open={detail === "afterIncome"} onClose={() => setDetail(null)} budgets={budgets} totalBudget={totalBudget} spent={spent} totalSpent={totalSpent} txs={txs} income={income} analytics={analytics} />
      <ConfirmDialog />
    </div>
  );
}

function CardBtn({ kind, label, value, icon, tone, bar, open, sub }: {
  kind: DetailKind; label: string; value: ReactNode; icon?: ReactNode; tone: "primary"|"accent"|"success"|"muted"; bar?: number; open: (k: DetailKind) => void; sub?: ReactNode;
}) {
  const [hover, setHover] = useState(false);
  return (
    <div className="relative group">
      <button onDoubleClick={() => open(kind)} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className="w-full text-left cursor-pointer">
        <StatCard label={label} value={value} icon={icon} tone={tone} bar={bar} sub={sub ?? ""} />
      </button>
      <div className={cn("absolute -top-1.5 -right-1.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[9px] font-semibold opacity-0 scale-75 transition-all pointer-events-none", hover && "opacity-100 scale-100")}>
        <MousePointer2 className="size-2.5" /> Double-click
      </div>
    </div>
  );
}

function DetailFilter({ dateRange, setDateRange, search, setSearch }: {
  dateRange: string; setDateRange: (r: any) => void; search: string; setSearch: (s: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 pb-4 border-b border-border">
      <Filter className="size-3.5 text-muted-foreground shrink-0" />
      <div className="flex items-center gap-1 text-xs">
        {(["7d", "30d", "90d", "all"] as const).map((r) => (
          <button key={r} onClick={() => setDateRange(r)} className={cn("px-2.5 py-1 rounded-lg font-semibold border transition-all", dateRange === r ? "bg-primary text-primary-foreground border-primary" : "bg-muted border-border hover:border-primary/40")}>{r === "all" ? "ALL" : r}</button>
        ))}
      </div>
      <div className="relative flex-1 max-w-[180px]">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground" />
        <input type="text" placeholder="Filter..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-7 pr-6 h-8 rounded-lg border border-border bg-muted/50 text-xs outline-none focus:border-primary transition-colors" />
        {search && <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X className="size-3" /></button>}
      </div>
    </div>
  );
}

function useDetailFilter(txs: any[]) {
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d" | "all">("all");
  const [searchRaw, setSearchRaw] = useState("");
  const search = useDebounce(searchRaw, 300);
  const filtered = useMemo(() => {
    const nowMs = Date.now();
    let rows = [...txs];
    if (dateRange === "7d") rows = rows.filter((t) => nowMs - new Date(t.date).getTime() < 604800000);
    else if (dateRange === "30d") rows = rows.filter((t) => nowMs - new Date(t.date).getTime() < 2592000000);
    else if (dateRange === "90d") rows = rows.filter((t) => nowMs - new Date(t.date).getTime() < 7776000000);
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((t) => t.merchant?.toLowerCase().includes(q) || t.category?.toLowerCase().includes(q));
    }
    return rows;
  }, [txs, dateRange, search]);
  return { dateRange, setDateRange, search: searchRaw, setSearch: setSearchRaw, filtered };
}

function TotalBudgetSheet({ open, onClose, budgets, totalBudget, spent, totalSpent, txs }: {
  open: boolean; onClose: () => void; budgets: any[]; totalBudget: number; spent: any[]; totalSpent: number; txs: any[];
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const budgetChart = useMemo(() => {
    return budgets.map((b) => {
      const s = spent.find((x: any) => x.category === b.category)?.amount ?? 0;
      return { category: b.category, budget: b.monthly, spent: s };
    });
  }, [budgets, spent]);
  const detailTxs = useMemo(() => filtered.filter((t: any) => t.amount < 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><Target className="size-4" /> Total Budget details</SheetTitle>
            <SheetDescription>Category budget breakdown vs actuals.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="text-[10px] uppercase tracking-widest text-primary font-semibold">Budget</div>
              <div className="text-xl font-bold mt-0.5">{currency(totalBudget, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Categories</div>
              <div className="text-xl font-bold mt-0.5">{budgets.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Utilization</div>
              <div className="text-xl font-bold mt-0.5">{totalBudget > 0 ? `${Math.round((totalSpent / totalBudget) * 100)}%` : "—"}</div>
            </div>
          </div>
          {budgetChart.length > 0 && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={budgetChart}>
                  <defs><linearGradient id="budDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-15} textAnchor="end" height={50} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Area type="monotone" dataKey="budget" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#budDtl)" />
                  <Area type="monotone" dataKey="spent" stroke="hsl(var(--destructive))" strokeWidth={1.5} fill="none" strokeDasharray="4 3" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="divide-y divide-border">
            {budgetChart.map((b) => {
              const over = b.spent > b.budget;
              return (
                <div key={b.category} className="py-2.5 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <div className="size-7 rounded-lg bg-muted grid place-items-center text-[10px] font-bold">{b.category.slice(0, 2).toUpperCase()}</div>
                    <span className="font-medium capitalize">{b.category}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold">{currency(b.budget)}</span>
                    <span className={cn("font-semibold", over ? "text-destructive" : "text-success")}>{currency(b.spent)}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {detailTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest transactions</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {detailTxs.slice(0, 15).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2 capitalize">({t.category})</span><span className="text-muted-foreground ml-2">{new Date(t.date).toLocaleDateString()}</span></div>
                    <span className="font-semibold text-destructive">{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <Target className="size-3 inline mr-1 text-primary" /> {totalBudget > 0 ? `${Math.round((totalSpent / totalBudget) * 100)}% of total budget used${totalSpent > totalBudget ? " — over budget!" : "."}` : "No budgets set."}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function SpentMonthSheet({ open, onClose, budgets, totalBudget, spent, totalSpent, txs }: {
  open: boolean; onClose: () => void; budgets: any[]; totalBudget: number; spent: any[]; totalSpent: number; txs: any[];
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const detailTxs = useMemo(() => filtered.filter((t: any) => t.amount < 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><Target className="size-4" /> Spent This Month details</SheetTitle>
            <SheetDescription>Spending by category this month.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-accent/5 border border-accent/20">
              <div className="text-[10px] uppercase tracking-widest text-accent-foreground font-semibold">Spent</div>
              <div className="text-xl font-bold mt-0.5">{currency(totalSpent, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Categories</div>
              <div className="text-xl font-bold mt-0.5">{spent.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">vs Budget</div>
              <div className="text-xl font-bold mt-0.5">{totalBudget > 0 ? `${Math.round((totalSpent / totalBudget) * 100)}%` : "—"}</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spent}>
                <defs><linearGradient id="spentDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--accent-foreground))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--accent-foreground))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-15} textAnchor="end" height={50} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="amount" stroke="hsl(var(--accent-foreground))" strokeWidth={2} fill="url(#spentDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="divide-y divide-border">
            {spent.map((s: any) => (
              <div key={s.category} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg bg-accent/10 grid place-items-center text-accent-foreground text-[10px] font-bold uppercase">{s.category.slice(0, 3)}</div>
                  <span className="font-medium capitalize">{s.category}</span>
                </div>
                <span className="font-semibold">{currency(s.amount)}</span>
              </div>
            ))}
          </div>
          {detailTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest spending</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {detailTxs.slice(0, 15).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2 capitalize">({t.category})</span><span className="text-muted-foreground ml-2">{new Date(t.date).toLocaleDateString()}</span></div>
                    <span className="font-semibold text-destructive">{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <ArrowDownRight className="size-3 inline mr-1 text-accent-foreground" /> Top category: {spent[0]?.category ?? "—"} ({spent[0] ? currency(spent[0].amount) : "—"})
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function RemainingSheet({ open, onClose, budgets, totalBudget, spent, totalSpent, txs }: {
  open: boolean; onClose: () => void; budgets: any[]; totalBudget: number; spent: any[]; totalSpent: number; txs: any[];
}) {
  const remaining = Math.max(0, totalBudget - totalSpent);
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const detailTxs = useMemo(() => filtered.filter((t: any) => t.amount < 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);

  const recommendation = useMemo(() => {
    const overBudget = budgets.filter((b) => {
      const s = spent.find((x: any) => x.category === b.category)?.amount ?? 0;
      return s > b.monthly;
    });
    const underBudget = budgets.filter((b) => {
      const s = spent.find((x: any) => x.category === b.category)?.amount ?? 0;
      return s < b.monthly * 0.5;
    });
    return { overBudget, underBudget };
  }, [budgets, spent]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><PiggyBank className="size-4" /> Remaining details</SheetTitle>
            <SheetDescription>Recommended allocation of remaining budget.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Remaining</div>
              <div className="text-xl font-bold mt-0.5">{currency(remaining, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Over budget</div>
              <div className="text-xl font-bold mt-0.5">{recommendation.overBudget.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Under budget</div>
              <div className="text-xl font-bold mt-0.5">{recommendation.underBudget.length}</div>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between p-3 rounded-lg bg-success/5 border border-success/20"><span className="text-muted-foreground">Total Budget</span><span className="font-semibold">{currency(totalBudget, { compact: true })}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20"><span className="text-muted-foreground">Spent</span><span className="font-semibold text-destructive">{currency(totalSpent, { compact: true })}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-success/5 border border-success/20"><span className="text-muted-foreground">Remaining</span><span className="font-semibold text-success">{currency(remaining, { compact: true })}</span></div>
          </div>
          <div className="divide-y divide-border">
            {recommendation.overBudget.map((b: any) => (
              <div key={b.category} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg bg-destructive/10 grid place-items-center text-destructive text-[10px] font-bold uppercase">{b.category.slice(0, 2)}</div>
                  <span className="font-medium capitalize">{b.category}</span>
                  <span className="text-[10px] text-destructive">Over</span>
                </div>
                <span className="font-semibold">{currency(b.monthly)}</span>
              </div>
            ))}
            {recommendation.underBudget.map((b: any) => (
              <div key={b.category} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg bg-success/10 grid place-items-center text-success text-[10px] font-bold uppercase">{b.category.slice(0, 2)}</div>
                  <span className="font-medium capitalize">{b.category}</span>
                  <span className="text-[10px] text-success">Under</span>
                </div>
                <span className="font-semibold">{currency(b.monthly)}</span>
              </div>
            ))}
          </div>
          {detailTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest spending</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {detailTxs.slice(0, 15).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2">{new Date(t.date).toLocaleDateString()}</span></div>
                    <span className="font-semibold text-destructive">{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <PiggyBank className="size-3 inline mr-1 text-success" /> {remaining > 0 ? `You have ${currency(remaining, { compact: true })} remaining — consider saving or reallocating to over-budget categories.` : "No remaining budget — you've used it all."}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function AfterIncomeSheet({ open, onClose, budgets, totalBudget, spent, totalSpent, txs, income, analytics }: {
  open: boolean; onClose: () => void; budgets: any[]; totalBudget: number; spent: any[]; totalSpent: number; txs: any[]; income: number; analytics: any;
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const detailTxs = useMemo(() => filtered.sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);
  const afterIncome = income - totalSpent;
  const potentialSavings = afterIncome * 12;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><PiggyBank className="size-4" /> After Income details</SheetTitle>
            <SheetDescription>Savings projection after expenses.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">After income</div>
              <div className="text-xl font-bold mt-0.5">{currency(afterIncome, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Annual projection</div>
              <div className="text-xl font-bold mt-0.5">{currency(potentialSavings, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Savings rate</div>
              <div className="text-xl font-bold mt-0.5">{income > 0 ? `${Math.round((afterIncome / income) * 100)}%` : "—"}</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { label: "Income", value: income },
                { label: "Spent", value: -totalSpent },
                { label: "Remaining", value: afterIncome },
              ]}>
                <defs><linearGradient id="afterDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--success))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--success))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--success))" strokeWidth={2} fill="url(#afterDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between p-3 rounded-lg bg-success/5 border border-success/20"><span className="text-muted-foreground">Monthly Income</span><span className="font-semibold text-success">{currency(income, { compact: true })}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20"><span className="text-muted-foreground">Total Spent</span><span className="font-semibold text-destructive">{currency(totalSpent, { compact: true })}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-success/5 border border-success/20"><span className="text-muted-foreground">Available to Save</span><span className="font-semibold text-success">{currency(afterIncome, { compact: true })}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-primary/5 border border-primary/20"><span className="text-muted-foreground">Annual Projection</span><span className="font-semibold">{currency(potentialSavings, { compact: true })}</span></div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-success/5 border border-success/20 text-center">
              <div className="text-[10px] uppercase text-muted-foreground">Expense ratio</div>
              <div className="font-bold text-lg">{income > 0 ? `${Math.round((totalSpent / income) * 100)}%` : "—"}</div>
            </div>
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-center">
              <div className="text-[10px] uppercase text-muted-foreground">Target 50/30/20</div>
              <div className="font-bold text-lg">{income > 0 ? currency(income * 0.2, { compact: true }) : "—"}</div>
            </div>
          </div>
          {detailTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest transactions</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {detailTxs.slice(0, 15).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2">{new Date(t.date).toLocaleDateString()}</span></div>
                    <span className={cn("font-semibold", t.amount >= 0 ? "text-success" : "text-destructive")}>{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <PiggyBank className="size-3 inline mr-1 text-success" /> At this rate, you could save {currency(potentialSavings, { compact: true })} annually — {afterIncome > 0 ? "great progress!" : "consider reducing expenses."}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
