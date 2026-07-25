import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useCallback, type ReactNode } from "react";
import { useLiveAnalytics, useTransactions } from "@/lib/data-service";
import { currency } from "@/lib/finos-data";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { cn } from "@/lib/utils";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import {
  TrendingUp, TrendingDown, PiggyBank, AlertTriangle,
  MousePointer2, Filter, Search, X, Clock, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { useDebounce } from "@/hooks/use-debounce";
import { useConfirm } from "@/hooks/use-confirm";
import { FilterBar } from "@/components/filter-bar";

export const Route = createFileRoute("/cashflow")({
  head: () => ({ meta: [
    { title: "Cash Flow · SOICA finOS" },
    { name: "description", content: "AI-projected cash flow with what-if scenarios." },
    { property: "og:title", content: "Cash Flow · SOICA finOS" },
    { property: "og:description", content: "Forecast your balance 6 months ahead." },
  ]}),
  component: Cash,
});

type DetailKind = "balanceToday" | "balance6mo" | "monthlyNet" | "projectedLow";

function Cash() {
  const [savingsRaw, setSavingsRaw] = useState(0);
  const savings = useDebounce(savingsRaw, 300);
  const { confirm, ConfirmDialog } = useConfirm();
  const live = useLiveAnalytics();
  const { data: txs = [] } = useTransactions();
  const base = live.cashflowForecast;
  const data = base.map(r => ({ ...r, projected: r.projected == null ? null : r.projected + savings * 1000 }));
  const end = data[data.length - 1].projected ?? 0;
  const lowBal = Math.min(...data.filter(d => d.projected != null).map(d => d.projected as number));
  const [detail, setDetail] = useState<DetailKind | null>(null);

  const openDetail = useCallback((kind: DetailKind) => setDetail(kind), []);

  const balanceToday = live.totalLiquidity;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Analytics" title="Cash Flow Forecast" description="AI-projected balance, factoring in salary, bills, and recurring spend." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <CardBtn kind="balanceToday" label="Balance today" value={currency(balanceToday, { compact: true })} tone="primary" icon={<TrendingUp className="size-5" />} open={openDetail} />
        <CardBtn kind="balance6mo" label="Balance in 6 mo" value={currency(end, { compact: true })} tone="success" open={openDetail} />
        <CardBtn kind="monthlyNet" label="Monthly net" value={currency(live.monthlyIncome - live.monthlyExpenses, { compact: true })} tone="accent" open={openDetail} />
        <CardBtn kind="projectedLow" label="Projected low" value={currency(lowBal, { compact: true })} tone="muted" open={openDetail} />
      </div>

      <div className="p-6 bg-card border border-border rounded-xl shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h2 className="font-bold font-display">12-month view</h2>
          <div className="flex items-center gap-3">
            <label className="text-xs text-muted-foreground">Extra savings: <span className="font-bold text-foreground">${savingsRaw}k/mo</span></label>
            <input type="range" min={0} max={2} step={0.1} value={savingsRaw} onChange={e => setSavingsRaw(+e.target.value)} className="w-40 accent-primary" />
          </div>
        </div>
        <div className="h-96">
          <ResponsiveContainer>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="cfArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={n => `$${(n / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: any) => currency(v as number)} />
              <Area type="monotone" dataKey="actual" stroke="hsl(var(--muted-foreground))" strokeWidth={2} strokeDasharray="4 4" fill="none" />
              <Area type="monotone" dataKey="projected" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#cfArea)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <p className="text-xs uppercase tracking-widest text-primary font-semibold">What-if simulation</p>
        <p className="mt-2 text-sm">Drag the slider to see how extra monthly savings changes your 6-month outlook. Even <span className="font-bold">$500/mo</span> extra changes the trajectory significantly.</p>
      </div>

      <BalanceTodaySheet open={detail === "balanceToday"} onClose={() => setDetail(null)} txs={txs} balanceToday={balanceToday} live={live} />
      <Balance6moSheet open={detail === "balance6mo"} onClose={() => setDetail(null)} txs={txs} end={end} live={live} />
      <MonthlyNetSheet open={detail === "monthlyNet"} onClose={() => setDetail(null)} txs={txs} live={live} />
      <ProjectedLowSheet open={detail === "projectedLow"} onClose={() => setDetail(null)} txs={txs} lowBal={lowBal} live={live} />
      <ConfirmDialog />
    </div>
  );
}

function CardBtn({ kind, label, value, icon, tone, bar, open, sub }: {
  kind: DetailKind; label: string; value: ReactNode; icon?: ReactNode; tone: "primary"|"success"|"accent"|"muted"; bar?: number; open: (k: DetailKind) => void; sub?: ReactNode;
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

function BalanceTodaySheet({ open, onClose, txs, balanceToday, live }: {
  open: boolean; onClose: () => void; txs: any[]; balanceToday: number; live: any;
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const incTxs = useMemo(() => filtered.filter((t: any) => t.amount > 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);
  const expTxs = useMemo(() => filtered.filter((t: any) => t.amount < 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);
  const totalIn = incTxs.reduce((s: number, t: any) => s + t.amount, 0);
  const totalOut = Math.abs(expTxs.reduce((s: number, t: any) => s + t.amount, 0));

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><TrendingUp className="size-4" /> Balance today details</SheetTitle>
            <SheetDescription>Daily balance breakdown with income/expense split.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="text-[10px] uppercase tracking-widest text-primary font-semibold">Balance</div>
              <div className="text-xl font-bold mt-0.5">{currency(balanceToday, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Inflows</div>
              <div className="text-xl font-bold mt-0.5">{currency(totalIn, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-destructive/5 border border-destructive/20">
              <div className="text-[10px] uppercase tracking-widest text-destructive font-semibold">Outflows</div>
              <div className="text-xl font-bold mt-0.5">{currency(totalOut, { compact: true })}</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { label: "Inflows", value: totalIn },
                { label: "Outflows", value: -totalOut },
                { label: "Net", value: totalIn - totalOut },
              ]}>
                <defs><linearGradient id="balDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#balDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Income</div>
              <div className="font-bold mt-0.5">{currency(live.monthlyIncome, { compact: true })}/mo</div>
            </div>
            <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Expenses</div>
              <div className="font-bold mt-0.5">{currency(live.monthlyExpenses, { compact: true })}/mo</div>
            </div>
          </div>
          {incTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Recent income</p>
              <div className="divide-y divide-border max-h-40 overflow-y-auto">
                {incTxs.slice(0, 10).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <span className="font-medium">{t.merchant}</span>
                    <span className="font-semibold text-success">{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <TrendingUp className="size-3 inline mr-1 text-primary" /> Monthly net: {currency(live.monthlyIncome - live.monthlyExpenses, { compact: true })} — {live.monthlyIncome > 0 ? `${Math.round(((live.monthlyIncome - live.monthlyExpenses) / live.monthlyIncome) * 100)}%` : "—"} of income
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Balance6moSheet({ open, onClose, txs, end, live }: {
  open: boolean; onClose: () => void; txs: any[]; end: number; live: any;
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const forecast = live.cashflowForecast;
  const projData = forecast.filter((r: any) => r.projected != null);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><TrendingUp className="size-4" /> Balance in 6 months details</SheetTitle>
            <SheetDescription>Monthly projection chart and trajectory.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Projected</div>
              <div className="text-xl font-bold mt-0.5">{currency(end, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Months</div>
              <div className="text-xl font-bold mt-0.5">{projData.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Monthly net</div>
              <div className="text-xl font-bold mt-0.5">{currency(live.monthlyIncome - live.monthlyExpenses, { compact: true })}</div>
            </div>
          </div>
          {projData.length > 0 && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={projData}>
                  <defs><linearGradient id="projDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--success))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--success))" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Area type="monotone" dataKey="projected" stroke="hsl(var(--success))" strokeWidth={2} fill="url(#projDtl)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="divide-y divide-border">
            {projData.map((r: any) => {
              const net = live.monthlyIncome - live.monthlyExpenses;
              return (
                <div key={r.m} className="py-2.5 flex items-center justify-between text-sm">
                  <span className="font-medium">{r.m}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">{currency(r.projected)}</span>
                    <span className={cn("text-xs", net >= 0 ? "text-success" : "text-destructive")}>{net >= 0 ? "+" : ""}{currency(net, { compact: true })}/mo</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <TrendingUp className="size-3 inline mr-1 text-success" /> At current trajectory, balance in 6 months is projected at {currency(end, { compact: true })}.
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function MonthlyNetSheet({ open, onClose, txs, live }: {
  open: boolean; onClose: () => void; txs: any[]; live: any;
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
            <SheetTitle className="flex items-center gap-2"><PiggyBank className="size-4" /> Monthly net details</SheetTitle>
            <SheetDescription>Income vs expense split with net result.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Income</div>
              <div className="text-xl font-bold mt-0.5">{currency(inc, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-destructive/5 border border-destructive/20">
              <div className="text-[10px] uppercase tracking-widest text-destructive font-semibold">Expenses</div>
              <div className="text-xl font-bold mt-0.5">{currency(exp, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-accent/5 border border-accent/20">
              <div className="text-[10px] uppercase tracking-widest text-accent-foreground font-semibold">Net</div>
              <div className={cn("text-xl font-bold mt-0.5", net >= 0 ? "text-success" : "text-destructive")}>{currency(net, { compact: true })}</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { label: "Income", value: inc },
                { label: "Expenses", value: -exp },
                { label: "Net", value: net },
              ]}>
                <defs><linearGradient id="netDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--accent-foreground))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--accent-foreground))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--accent-foreground))" strokeWidth={2} fill="url(#netDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between p-3 rounded-lg bg-success/5 border border-success/20"><span className="text-muted-foreground">Monthly Income</span><span className="font-semibold text-success">{currency(live.monthlyIncome, { compact: true })}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20"><span className="text-muted-foreground">Monthly Expenses</span><span className="font-semibold text-destructive">{currency(live.monthlyExpenses, { compact: true })}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-accent/5 border border-accent/20"><span className="text-muted-foreground">Net</span><span className={cn("font-semibold", net >= 0 ? "text-success" : "text-destructive")}>{currency(net, { compact: true })}</span></div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-success/5 border border-success/20 text-center">
              <div className="text-[10px] uppercase text-muted-foreground">Income/Expense</div>
              <div className="font-bold text-lg">{exp > 0 ? (inc / exp).toFixed(2) : "∞"}x</div>
            </div>
            <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-center">
              <div className="text-[10px] uppercase text-muted-foreground">Savings rate</div>
              <div className="font-bold text-lg">{rate}%</div>
            </div>
          </div>
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <PiggyBank className="size-3 inline mr-1 text-accent-foreground" /> {net >= 0 ? `Positive cash flow of ${currency(net, { compact: true })}/mo — savings rate of ${rate}%.` : `Negative cash flow of ${currency(Math.abs(net), { compact: true })}/mo — consider cutting expenses.`}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function ProjectedLowSheet({ open, onClose, txs, lowBal, live }: {
  open: boolean; onClose: () => void; txs: any[]; lowBal: number; live: any;
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const forecast = live.cashflowForecast;
  const projData = forecast.filter((r: any) => r.projected != null);
  const lowMonth = projData.find((r: any) => r.projected === lowBal)?.m ?? "—";
  const risky = lowBal < live.monthlyExpenses * 2;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><AlertTriangle className="size-4" /> Projected low details</SheetTitle>
            <SheetDescription>Risk analysis on projected minimum balance.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Projected low</div>
              <div className="text-xl font-bold mt-0.5">{currency(lowBal, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Occurs</div>
              <div className="text-xl font-bold mt-0.5">{lowMonth}</div>
            </div>
            <div className={cn("p-3 rounded-xl", risky ? "bg-destructive/5 border border-destructive/20" : "bg-success/5 border border-success/20")}>
              <div className={cn("text-[10px] uppercase tracking-widest font-semibold", risky ? "text-destructive" : "text-success")}>Risk</div>
              <div className="text-xl font-bold mt-0.5">{risky ? "High" : "Low"}</div>
            </div>
          </div>
          {projData.length > 0 && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={projData}>
                  <defs><linearGradient id="lowDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={risky ? "hsl(var(--destructive))" : "hsl(var(--success))"} stopOpacity={0.3} /><stop offset="100%" stopColor={risky ? "hsl(var(--destructive))" : "hsl(var(--success))"} stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Area type="monotone" dataKey="projected" stroke={risky ? "hsl(var(--destructive))" : "hsl(var(--success))"} strokeWidth={2} fill="url(#lowDtl)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Low point</span><span className="font-semibold">{currency(lowBal, { compact: true })} ({lowMonth})</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Monthly expenses</span><span className="font-semibold">{currency(live.monthlyExpenses, { compact: true })}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Coverage ratio</span><span className={cn("font-semibold", risky ? "text-destructive" : "text-success")}>{live.monthlyExpenses > 0 ? `${(lowBal / live.monthlyExpenses).toFixed(1)}x` : "∞"}</span></div>
          </div>
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <AlertTriangle className="size-3 inline mr-1" /> {risky ? `Low balance of ${currency(lowBal, { compact: true })} only covers ${(lowBal / live.monthlyExpenses).toFixed(1)} months of expenses — below the recommended 3-6 month emergency fund.` : `Low balance of ${currency(lowBal, { compact: true })} provides adequate cushion.`}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
