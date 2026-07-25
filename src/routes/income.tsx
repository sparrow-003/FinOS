import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useCallback, type ReactNode } from "react";
import { useLiveAnalytics, useTransactions } from "@/lib/data-service";
import { currency } from "@/lib/finos-data";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { cn } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, ComposedChart, Line, PieChart, Pie, Cell,
} from "recharts";
import {
  TrendingUp, TrendingDown, PiggyBank, Percent, ArrowUpRight, ArrowDownRight,
  X, Search, Loader2, MousePointer2, Filter, Clock,
} from "lucide-react";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { useDebounce } from "@/hooks/use-debounce";
import { useConfirm } from "@/hooks/use-confirm";
import { FilterBar } from "@/components/filter-bar";

export const Route = createFileRoute("/income")({
  head: () => ({ meta: [
    { title: "Income vs Expense · SOICA finOS" },
    { name: "description", content: "6-month income vs expense trend and savings rate." },
    { property: "og:title", content: "Income vs Expense · SOICA finOS" },
    { property: "og:description", content: "Track earnings, spend, and savings over time." },
  ]}),
  component: Income,
});

type DetailKind = "income" | "expenses" | "savings" | "rate";

function Income() {
  const live = useLiveAnalytics();
  const { data: txs = [] } = useTransactions();
  const data = live.monthlyIncomeExpense;
  const [detail, setDetail] = useState<DetailKind | null>(null);
  const [dateRange, setDateRange] = useState<"30d" | "90d" | "all">("all");
  const [searchRaw, setSearchRaw] = useState("");
  const search = useDebounce(searchRaw, 300);

  const filtered = useMemo(() => {
    const nowMs = Date.now();
    let rows = [...txs];
    if (dateRange === "30d") rows = rows.filter((t) => nowMs - new Date(t.date).getTime() < 2592000000);
    else if (dateRange === "90d") rows = rows.filter((t) => nowMs - new Date(t.date).getTime() < 7776000000);
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((t) => t.merchant.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
    }
    return rows;
  }, [txs, dateRange, search]);

  const incomeTxs = useMemo(() => filtered.filter((t) => t.amount > 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);
  const expenseTxs = useMemo(() => filtered.filter((t) => t.amount < 0).sort((a, b) => +new Date(b.date) - +new Date(a.date)), [filtered]);

  const incomeBySource = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of incomeTxs) map.set(t.merchant, (map.get(t.merchant) ?? 0) + t.amount);
    return [...map.entries()].map(([merchant, amount]) => ({ merchant, amount: Math.round(amount) })).sort((a, b) => b.amount - a.amount);
  }, [incomeTxs]);

  const expenseByCat = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of expenseTxs) map.set(t.category, (map.get(t.category) ?? 0) + Math.abs(t.amount));
    return [...map.entries()].map(([cat, amount]) => ({ category: cat, amount: Math.round(amount) })).sort((a, b) => b.amount - a.amount);
  }, [expenseTxs]);

  const netByMonth = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>();
    for (const t of filtered) {
      const m = t.date.slice(0, 7);
      const r = map.get(m) ?? { income: 0, expense: 0 };
      if (t.amount > 0) r.income += t.amount;
      else r.expense += Math.abs(t.amount);
      map.set(m, r);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, v]) => ({
      month: month.slice(5),
      income: Math.round(v.income),
      expense: Math.round(v.expense),
      net: Math.round(v.income - v.expense),
    }));
  }, [filtered]);

  const totalIncome = incomeTxs.reduce((s, t) => s + t.amount, 0);
  const totalExpense = expenseTxs.reduce((s, t) => s + Math.abs(t.amount), 0);
  const totalNet = totalIncome - totalExpense;
  const ratePct = totalIncome > 0 ? Math.round((totalNet / totalIncome) * 100) : 0;

  const openDetail = useCallback((kind: DetailKind) => setDetail(kind), []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Analytics" title="Income vs Expense" description="Six months of earnings, spend, and net savings — side by side." />

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs">
          {(["30d", "90d", "all"] as const).map((r) => (
            <button key={r} onClick={() => setDateRange(r)} className={cn("px-3 py-1.5 rounded-lg font-semibold border transition-all", dateRange === r ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:border-primary/40")}>{r === "all" ? "ALL" : r}</button>
          ))}
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input type="text" placeholder="Search transactions..." value={searchRaw} onChange={(e) => setSearchRaw(e.target.value)} className="w-full pl-9 pr-8 h-9 rounded-xl border border-border bg-card text-xs outline-none focus:border-primary transition-colors" />
          {searchRaw && <button onClick={() => setSearchRaw("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X className="size-3.5" /></button>}
        </div>
        <div className="text-xs text-muted-foreground">{filtered.length} transactions</div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <CardBtn kind="income" label="Monthly Income" value={currency(live.monthlyIncome, { compact: true })} icon={<TrendingUp className="size-5" />} tone="success" open={openDetail} />
        <CardBtn kind="expenses" label="Monthly Expenses" value={currency(live.monthlyExpenses, { compact: true })} icon={<TrendingDown className="size-5" />} tone="muted" open={openDetail} />
        <CardBtn kind="savings" label="Net Savings" value={currency(live.monthlySavings, { compact: true })} icon={<PiggyBank className="size-5" />} tone="primary" open={openDetail} />
        <CardBtn kind="rate" label="Savings Rate" value={`${live.savingsRate}%`} icon={<Percent className="size-5" />} tone="accent" bar={live.savingsRate / 100} open={openDetail} />
      </div>

      <div className="p-6 bg-card border border-border rounded-xl shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold font-display">Trend</h2>
          <span className="text-xs text-muted-foreground">Income · Expense · Net</span>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
              <Bar dataKey="income" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="expense" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} barSize={20} />
              <Line type="monotone" dataKey="net" stroke="hsl(var(--accent-foreground))" strokeWidth={2} dot={{ r: 3, fill: "hsl(var(--accent-foreground))" }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <h2 className="font-bold font-display mb-3">Monthly breakdown</h2>
          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground uppercase tracking-widest">
                  <th className="text-left py-2 font-semibold">Month</th>
                  <th className="text-right py-2 font-semibold">Income</th>
                  <th className="text-right py-2 font-semibold">Expenses</th>
                  <th className="text-right py-2 font-semibold">Net</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r) => {
                  const net = r.income - r.expense;
                  return (
                    <tr key={r.month} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-2 font-medium">{r.month}</td>
                      <td className="py-2 text-right text-success font-semibold">{currency(r.income)}</td>
                      <td className="py-2 text-right text-destructive font-semibold">{currency(r.expense)}</td>
                      <td className={cn("py-2 text-right font-bold", net >= 0 ? "text-success" : "text-destructive")}>{currency(net)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <h2 className="font-bold font-display mb-3">Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Average income</span><span className="font-semibold">{currency(live.monthlyIncome)}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Average expenses</span><span className="font-semibold">{currency(live.monthlyExpenses)}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Savings rate</span><span className="font-semibold text-success">{live.savingsRate}%</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Annual projection</span><span className="font-semibold">{currency(live.monthlySavings * 12, { compact: true })}</span></div>
          </div>
        </div>
      </div>

      <IncomeSheet
        open={detail === "income"} onClose={() => setDetail(null)}
        txs={txs} label="Income"
        icon={<TrendingUp className="size-4" />}
        total={totalIncome} count={incomeTxs.length}
        chartData={incomeBySource} chartKey="merchant" chartColor="hsl(var(--success))"
        breakdown={incomeBySource.map((s) => ({ label: s.merchant, value: s.amount, badge: s.merchant.slice(0, 2).toUpperCase() }))}
        insight={<><ArrowUpRight className="size-3 inline mr-1 text-success" /> Income is {totalIncome > 0 ? `${Math.round((totalIncome / (totalExpense || 1)) * 100)}%` : "N/A"} of total expense coverage.</>}
      />

      <ExpenseSheet
        open={detail === "expenses"} onClose={() => setDetail(null)}
        txs={txs} label="Expenses"
        icon={<TrendingDown className="size-4" />}
        total={totalExpense} count={expenseTxs.length}
        chartData={expenseByCat} chartKey="category" chartColor="hsl(var(--destructive))"
        breakdown={expenseByCat.map((c) => ({ label: c.category, value: c.amount, badge: c.category.slice(0, 3) }))}
        insight={<><ArrowDownRight className="size-3 inline mr-1 text-destructive" /> Top category: {expenseByCat[0]?.category ?? "—"} ({expenseByCat[0] ? currency(expenseByCat[0].amount) : "—"})</>}
      />

      <SavingsSheet
        open={detail === "savings"} onClose={() => setDetail(null)}
        txs={txs} label="Net Savings"
        total={totalNet} ratePct={ratePct}
        netByMonth={netByMonth}
      />

      <RateSheet
        open={detail === "rate"} onClose={() => setDetail(null)}
        txs={txs} label="Savings Rate"
        ratePct={ratePct}
        totalIncome={totalIncome} totalExpense={totalExpense} totalNet={totalNet}
        netByMonth={netByMonth}
      />
    </div>
  );
}

function CardBtn({ kind, label, value, icon, tone, bar, open }: {
  kind: DetailKind; label: string; value: string; icon: ReactNode; tone: "success" | "muted" | "primary" | "accent"; bar?: number; open: (k: DetailKind) => void;
}) {
  const [hover, setHover] = useState(false);
  return (
    <div className="relative group">
      <button
        onDoubleClick={() => open(kind)}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className="w-full text-left cursor-pointer"
      >
        <StatCard label={label} value={value} icon={icon} tone={tone} bar={bar} sub="" />
      </button>
      <div className={cn("absolute -top-1.5 -right-1.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[9px] font-semibold opacity-0 scale-75 transition-all pointer-events-none", hover && "opacity-100 scale-100")}>
        <MousePointer2 className="size-2.5" /> Double-click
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
      rows = rows.filter((t) => t.merchant.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
    }
    return rows;
  }, [txs, dateRange, search]);
  return { dateRange, setDateRange, search: searchRaw, setSearch: setSearchRaw, filtered };
}

type IncomeSheetProps = {
  open: boolean; onClose: () => void; txs: any[]; label: string; icon: ReactNode;
  total: number; count: number; chartData: any[]; chartKey: string; chartColor: string;
  breakdown: { label: string; value: number; badge: string }[];
  insight: ReactNode;
};

function IncomeSheet(props: IncomeSheetProps) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(props.txs);
  const detailTxs = useMemo(() => filtered.filter((t: any) => t.amount > 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);
  const detailTotal = useMemo(() => detailTxs.reduce((s: number, t: any) => s + t.amount, 0), [detailTxs]);
  const detailChart = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of detailTxs) m.set(t.merchant, (m.get(t.merchant) ?? 0) + t.amount);
    return [...m.entries()].map(([k, v]) => ({ [props.chartKey]: k, amount: Math.round(v) })).sort((a: any, b: any) => b.amount - a.amount);
  }, [detailTxs, props.chartKey]);

  return (
    <Sheet open={props.open} onOpenChange={(o) => !o && props.onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">{props.icon} {props.label} details</SheetTitle>
            <SheetDescription>All income sources with inline filters.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Total</div>
              <div className="text-xl font-bold mt-0.5">{currency(detailTotal)}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Transactions</div>
              <div className="text-xl font-bold mt-0.5">{detailTxs.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Sources</div>
              <div className="text-xl font-bold mt-0.5">{detailChart.length}</div>
            </div>
          </div>
          {detailChart.length > 0 && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={detailChart}>
                  <defs><linearGradient id="incDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={props.chartColor} stopOpacity={0.3} /><stop offset="100%" stopColor={props.chartColor} stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey={props.chartKey} stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-15} textAnchor="end" height={50} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Area type="monotone" dataKey="amount" stroke={props.chartColor} strokeWidth={2} fill="url(#incDtl)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="divide-y divide-border">
            {detailChart.slice(0, 20).map((s: any) => (
              <div key={s[props.chartKey]} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg bg-success/10 grid place-items-center text-success text-[10px] font-bold">{s[props.chartKey].slice(0, 2).toUpperCase()}</div>
                  <span className="font-medium">{s[props.chartKey]}</span>
                </div>
                <span className="font-semibold">{currency(s.amount)}</span>
              </div>
            ))}
            {detailChart.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">No data in this period.</p>}
          </div>
          {detailTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest transactions</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {detailTxs.slice(0, 15).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2">{new Date(t.date).toLocaleDateString()}</span></div>
                    <span className="font-semibold text-success">{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">{props.insight}</div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

type ExpenseSheetProps = {
  open: boolean; onClose: () => void; txs: any[]; label: string; icon: ReactNode;
  total: number; count: number; chartData: any[]; chartKey: string; chartColor: string;
  breakdown: { label: string; value: number; badge: string }[];
  insight: ReactNode;
};

function ExpenseSheet(props: ExpenseSheetProps) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(props.txs);
  const detailTxs = useMemo(() => filtered.filter((t: any) => t.amount < 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);
  const detailTotal = useMemo(() => Math.abs(detailTxs.reduce((s: number, t: any) => s + t.amount, 0)), [detailTxs]);
  const detailChart = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of detailTxs) m.set(t.category, (m.get(t.category) ?? 0) + Math.abs(t.amount));
    return [...m.entries()].map(([k, v]) => ({ [props.chartKey]: k, amount: Math.round(v) })).sort((a: any, b: any) => b.amount - a.amount);
  }, [detailTxs, props.chartKey]);

  return (
    <Sheet open={props.open} onOpenChange={(o) => !o && props.onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">{props.icon} {props.label} details</SheetTitle>
            <SheetDescription>All expenses broken down by category.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-destructive/5 border border-destructive/20">
              <div className="text-[10px] uppercase tracking-widest text-destructive font-semibold">Total</div>
              <div className="text-xl font-bold mt-0.5">{currency(detailTotal)}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Transactions</div>
              <div className="text-xl font-bold mt-0.5">{detailTxs.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Categories</div>
              <div className="text-xl font-bold mt-0.5">{detailChart.length}</div>
            </div>
          </div>
          {detailChart.length > 0 && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={detailChart}>
                  <defs><linearGradient id="expDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={props.chartColor} stopOpacity={0.3} /><stop offset="100%" stopColor={props.chartColor} stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey={props.chartKey} stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-15} textAnchor="end" height={50} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Area type="monotone" dataKey="amount" stroke={props.chartColor} strokeWidth={2} fill="url(#expDtl)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="divide-y divide-border">
            {detailChart.slice(0, 20).map((s: any) => (
              <div key={s[props.chartKey]} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg bg-destructive/10 grid place-items-center text-destructive text-[10px] font-bold uppercase">{s[props.chartKey].slice(0, 3)}</div>
                  <span className="font-medium capitalize">{s[props.chartKey]}</span>
                </div>
                <span className="font-semibold">{currency(s.amount)}</span>
              </div>
            ))}
            {detailChart.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">No data in this period.</p>}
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
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">{props.insight}</div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function SavingsSheet({ open, onClose, txs, total, ratePct, netByMonth }: {
  open: boolean; onClose: () => void; txs: any[]; label: string;
  total: number; ratePct: number; netByMonth: { month: string; income: number; expense: number; net: number }[];
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const detailNet = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>();
    for (const t of filtered) {
      const m = t.date.slice(0, 7);
      const r = map.get(m) ?? { income: 0, expense: 0 };
      if (t.amount > 0) r.income += t.amount;
      else r.expense += Math.abs(t.amount);
      map.set(m, r);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, v]) => ({
      month: month.slice(5),
      income: Math.round(v.income),
      expense: Math.round(v.expense),
      net: Math.round(v.income - v.expense),
    }));
  }, [filtered]);
  const detailTotal = useMemo(() => filtered.reduce((s: number, t: any) => s + (t.amount > 0 ? t.amount : t.amount), 0), [filtered]);
  const detailRate = useMemo(() => {
    const inc = filtered.filter((t: any) => t.amount > 0).reduce((s: number, t: any) => s + t.amount, 0);
    const exp = Math.abs(filtered.filter((t: any) => t.amount < 0).reduce((s: number, t: any) => s + t.amount, 0));
    return inc > 0 ? Math.round(((inc - exp) / inc) * 100) : 0;
  }, [filtered]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><PiggyBank className="size-4" /> Net Savings details</SheetTitle>
            <SheetDescription>Month-by-month savings with income/expense breakdown.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="text-[10px] uppercase tracking-widest text-primary font-semibold">Net</div>
              <div className={cn("text-xl font-bold mt-0.5", detailTotal >= 0 ? "text-success" : "text-destructive")}>{currency(detailTotal)}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Savings rate</div>
              <div className={cn("text-xl font-bold mt-0.5", detailRate >= 20 ? "text-success" : detailRate >= 10 ? "text-accent-foreground" : "text-destructive")}>{detailRate}%</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Months</div>
              <div className="text-xl font-bold mt-0.5">{detailNet.length}</div>
            </div>
          </div>
          {detailNet.length > 0 && (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={detailNet}>
                  <defs>
                    <linearGradient id="savDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Area type="monotone" dataKey="net" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#savDtl)" />
                  <Area type="monotone" dataKey="income" stroke="hsl(var(--success))" strokeWidth={1.5} fill="none" strokeDasharray="4 3" />
                  <Area type="monotone" dataKey="expense" stroke="hsl(var(--destructive))" strokeWidth={1.5} fill="none" strokeDasharray="4 3" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="divide-y divide-border">
            {detailNet.map((r) => (
              <div key={r.month} className="py-2.5 flex items-center justify-between text-sm">
                <span className="font-medium">{r.month}</span>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-success">{currency(r.income)}</span>
                  <span className="text-destructive">{currency(r.expense)}</span>
                  <span className={cn("font-bold tabular-nums", r.net >= 0 ? "text-success" : "text-destructive")}>{currency(r.net)}</span>
                </div>
              </div>
            ))}
            {detailNet.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">No data in this period.</p>}
          </div>
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <PiggyBank className="size-3 inline mr-1 text-primary" /> Annual projection at current rate: <span className="font-semibold">{currency(detailTotal * 12, { compact: true })}</span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function RateSheet({ open, onClose, txs, ratePct, totalIncome, totalExpense, totalNet, netByMonth }: {
  open: boolean; onClose: () => void; txs: any[]; label: string;
  ratePct: number; totalIncome: number; totalExpense: number; totalNet: number;
  netByMonth: { month: string; income: number; expense: number; net: number }[];
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const inc = useMemo(() => filtered.filter((t: any) => t.amount > 0).reduce((s: number, t: any) => s + t.amount, 0), [filtered]);
  const exp = useMemo(() => Math.abs(filtered.filter((t: any) => t.amount < 0).reduce((s: number, t: any) => s + t.amount, 0)), [filtered]);
  const net = inc - exp;
  const rate = inc > 0 ? Math.round((net / inc) * 100) : 0;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><Percent className="size-4" /> Savings Rate details</SheetTitle>
            <SheetDescription>Your savings rate across periods.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-accent/5 border border-accent/20">
              <div className="text-[10px] uppercase tracking-widest text-accent-foreground font-semibold">Current rate</div>
              <div className="text-3xl font-bold mt-1">{rate}%</div>
            </div>
            <div className="p-4 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Target</div>
              <div className="text-3xl font-bold mt-1">20%</div>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-medium">Progress to 20% target</span>
              <span className="font-semibold">{Math.min(100, Math.round((rate / 20) * 100))}%</span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div className={cn("h-full rounded-full transition-all duration-700", rate >= 20 ? "bg-success" : "bg-accent-foreground")} style={{ width: `${Math.min(100, (rate / 20) * 100)}%` }} />
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1"><span>0%</span><span>20%</span><span>50%</span></div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={netByMonth}>
                <defs><linearGradient id="rateDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--accent-foreground))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--accent-foreground))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="net" stroke="hsl(var(--accent-foreground))" strokeWidth={2} fill="url(#rateDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Income</span><span className="font-semibold text-success">{currency(inc)}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Expenses</span><span className="font-semibold text-destructive">{currency(exp)}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Savings</span><span className={cn("font-semibold", net >= 0 ? "text-success" : "text-destructive")}>{currency(net)}</span></div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-success/5 border border-success/20 text-center">
              <div className="text-muted-foreground">Income/Expense</div>
              <div className="font-bold text-lg">{exp > 0 ? (inc / exp).toFixed(2) : "∞"}x</div>
            </div>
            <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-center">
              <div className="text-muted-foreground">Expense ratio</div>
              <div className="font-bold text-lg">{inc > 0 ? `${Math.round((exp / inc) * 100)}%` : "—"}</div>
            </div>
          </div>
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <Percent className="size-3 inline mr-1 text-accent-foreground" /> {rate >= 20 ? "You're hitting the 20% savings target — great discipline!" : rate >= 10 ? "Good progress. Cutting discretionary spend by 10% would get you to 20%." : "Focus on reducing non-essential spending to boost your savings rate."}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
