import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useCallback, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLiveAnalytics, useTransactions } from "@/lib/data-service";
import { currency, categoryColor } from "@/lib/finos-data";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { cn } from "@/lib/utils";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid, AreaChart, Area } from "recharts";
import {
  TrendingUp, Calendar, ShoppingBag, BrainCircuit, TrendingDown, Minus, Loader2,
  MousePointer2, Filter, Search, X, Clock, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { useDebounce } from "@/hooks/use-debounce";
import { useRateLimit } from "@/hooks/use-rate-limit";
import { FilterBar } from "@/components/filter-bar";

export const Route = createFileRoute("/spending")({
  head: () => ({ meta: [
    { title: "Spending Analysis · SOICA finOS" },
    { name: "description", content: "Deep AI analysis with ML-powered category predictions." },
  ]}),
  component: Spending,
});

type DetailKind = "monthlySpend" | "dailyAvg" | "topCategory" | "weekendShare";

const TrendIcon = ({ trend }: { trend: "up" | "down" | "stable" }) =>
  trend === "up" ? <TrendingUp className="size-4 text-destructive" />
  : trend === "down" ? <TrendingDown className="size-4 text-success" />
  : <Minus className="size-4 text-muted-foreground" />;

function Spending() {
  const live = useLiveAnalytics();
  const { data: txs = [] } = useTransactions();
  const cats = live.spendByCategory;
  const merchants = live.spendByMerchant.slice(0, 8);
  const daily = live.dailySpending.slice(-14);
  const ww = live.weekendVsWeekday;
  const total = cats.reduce((s, c) => s + c.amount, 0);
  const avg = Math.round(total / 30);
  const top = cats[0];
  const [detail, setDetail] = useState<DetailKind | null>(null);

  const predictionRateLimit = useRateLimit(async () => {
    const { getPrediction } = await import("@/lib/ml.functions");
    return getPrediction({ data: { values: [total * 0.9, total * 0.95, total, total * 1.05], periods: 3 } });
  }, 5, 60000);

  const { data: prediction } = useQuery({
    queryKey: ["spending-prediction", total],
    queryFn: () => predictionRateLimit.call() ?? Promise.resolve(null),
    enabled: total > 0,
    staleTime: 60000,
  });

  const categoryPredRateLimit = useRateLimit(async () => {
    const { getCategoryPredictions } = await import("@/lib/ml.functions");
    const txns = live.monthlyIncomeExpense.flatMap((m) => [
      { amount: -m.expense, merchant: "expenses", description: "Monthly expenses", date: `${m.month}-01` },
    ]);
    return getCategoryPredictions({ data: { transactions: txns } });
  }, 5, 60000);

  const { data: categoryPreds } = useQuery({
    queryKey: ["category-prediction", live.monthlyIncomeExpense.length],
    queryFn: () => categoryPredRateLimit.call() ?? Promise.resolve(null),
    enabled: live.monthlyIncomeExpense.length > 0,
    staleTime: 60000,
  });

  const openDetail = useCallback((kind: DetailKind) => setDetail(kind), []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Analytics" title="Spending analysis" description="How you spend — analyzed daily, by merchant, by category." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <CardBtn kind="monthlySpend" label="Monthly Spend" value={currency(total, { compact: true })} tone="primary" icon={<ShoppingBag className="size-5" />} open={openDetail} />
        <CardBtn kind="dailyAvg" label="Daily Average" value={currency(avg)} tone="accent" icon={<Calendar className="size-5" />} open={openDetail} />
        <CardBtn kind="topCategory" label="Top Category" value={top?.category ?? "—"} sub={currency(top?.amount ?? 0)} tone="success" open={openDetail} />
        <CardBtn kind="weekendShare" label="Weekend Share" value={`${Math.round((ww.weekend / (ww.weekend + ww.weekday)) * 100)}%`} sub={currency(ww.weekend, { compact: true })} tone="muted" icon={<TrendingUp className="size-5" />} open={openDetail} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <h2 className="font-bold font-display mb-4">Category share</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={cats.map(c => ({ name: c.category, value: c.amount, fill: categoryColor(c.category as any) }))} innerRadius={50} outerRadius={110} paddingAngle={2} dataKey="value">
                  {cats.map((c, i) => <Cell key={i} fill={categoryColor(c.category as any)} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: any) => currency(v as number)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <h2 className="font-bold font-display mb-4">Daily trend (14 days)</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={n => `$${n}`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: any) => currency(v as number)} />
                <Line type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {prediction && (
        <div className="p-6 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <BrainCircuit className="size-5 text-accent-foreground" />
            <h2 className="font-bold font-display">ML Spending Forecast</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">Next month</p>
              <p className="font-bold text-lg">{currency(prediction.nextValue)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">Confidence</p>
              <p className="font-bold">{(prediction.confidence * 100).toFixed(0)}%</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">Trend</p>
              <p className="font-bold inline-flex items-center gap-1"><TrendIcon trend={prediction.trend} />{prediction.trend}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground">Regime</p>
              <p className="font-bold capitalize">{prediction.regime}</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex gap-1 items-end h-12">
              {prediction.forecast.map((f, i) => {
                const h = f.predicted ? Math.min(100, (f.predicted / (prediction.nextValue || 1)) * 90) : 0;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <p className="text-[9px] text-muted-foreground">${f.predicted?.toFixed(0)}</p>
                    <div className="w-full bg-primary/20 rounded-t" style={{ height: `${Math.max(8, h)}%` }} />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
              {prediction.forecast.map((f, i) => <span key={i}>{new Date(f.date).toLocaleDateString("en", { weekday: "short" })}</span>)}
            </div>
          </div>
        </div>
      )}

      <div className="p-6 bg-card border border-border rounded-xl shadow-card">
        <h2 className="font-bold font-display mb-4">Top merchants</h2>
        <div className="space-y-3">
          {merchants.map((m, i) => (
            <div key={m.merchant} className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground w-5">{i + 1}.</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{m.merchant}</span>
                  <span className="text-sm font-semibold tabular-nums">{currency(m.amount)}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full gradient-primary" style={{ width: `${(m.amount / total) * 100}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <MonthlySpendSheet open={detail === "monthlySpend"} onClose={() => setDetail(null)} txs={txs} cats={cats} total={total} />
      <DailyAvgSheet open={detail === "dailyAvg"} onClose={() => setDetail(null)} txs={txs} daily={daily} avg={avg} />
      <TopCategorySheet open={detail === "topCategory"} onClose={() => setDetail(null)} txs={txs} top={top} cats={cats} />
      <WeekendShareSheet open={detail === "weekendShare"} onClose={() => setDetail(null)} txs={txs} ww={ww} total={total} />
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

function MonthlySpendSheet({ open, onClose, txs, cats, total }: {
  open: boolean; onClose: () => void; txs: any[]; cats: any[]; total: number;
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const detailTxs = useMemo(() => filtered.filter((t: any) => t.amount < 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><ShoppingBag className="size-4" /> Monthly Spend details</SheetTitle>
            <SheetDescription>Category breakdown of total monthly spend.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="text-[10px] uppercase tracking-widest text-primary font-semibold">Total</div>
              <div className="text-xl font-bold mt-0.5">{currency(total, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Categories</div>
              <div className="text-xl font-bold mt-0.5">{cats.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Top cat</div>
              <div className="text-xl font-bold mt-0.5 capitalize">{cats[0]?.category ?? "—"}</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cats}>
                <defs><linearGradient id="mspDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-15} textAnchor="end" height={50} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#mspDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="divide-y divide-border">
            {cats.map((c: any) => (
              <div key={c.category} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg grid place-items-center text-[10px] font-bold" style={{ background: `${categoryColor(c.category as any)}20`, color: categoryColor(c.category as any) }}>{c.category.slice(0, 3).toUpperCase()}</div>
                  <span className="font-medium capitalize">{c.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{Math.round((c.amount / total) * 100)}%</span>
                  <span className="font-semibold">{currency(c.amount)}</span>
                </div>
              </div>
            ))}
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
            <ShoppingBag className="size-3 inline mr-1 text-primary" /> Top category: {cats[0]?.category ?? "—"} ({cats[0] ? currency(cats[0].amount) : "—"}) — {cats[0] ? `${Math.round((cats[0].amount / total) * 100)}%` : "—"} of total spend.
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DailyAvgSheet({ open, onClose, txs, daily, avg }: {
  open: boolean; onClose: () => void; txs: any[]; daily: any[]; avg: number;
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const detailTxs = useMemo(() => filtered.filter((t: any) => t.amount < 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);
  const dailyTotal = detailTxs.reduce((s: number, t: any) => s + Math.abs(t.amount), 0);
  const dailyAvg = detailTxs.length > 0 ? Math.round(dailyTotal / Math.max(1, [...new Set(detailTxs.map((t: any) => t.date.slice(0, 10)))].length)) : 0;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><Calendar className="size-4" /> Daily Average details</SheetTitle>
            <SheetDescription>Daily trend chart with averages.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-accent/5 border border-accent/20">
              <div className="text-[10px] uppercase tracking-widest text-accent-foreground font-semibold">Avg/day</div>
              <div className="text-xl font-bold mt-0.5">{currency(avg)}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Filtered avg</div>
              <div className="text-xl font-bold mt-0.5">{currency(dailyAvg)}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Days</div>
              <div className="text-xl font-bold mt-0.5">{daily.length}</div>
            </div>
          </div>
          {daily.length > 0 && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={daily}>
                  <defs><linearGradient id="avgDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--accent-foreground))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--accent-foreground))" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${n}`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Area type="monotone" dataKey="amount" stroke="hsl(var(--accent-foreground))" strokeWidth={2} fill="url(#avgDtl)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="divide-y divide-border">
            {daily.map((d: any) => (
              <div key={d.day} className="py-2.5 flex items-center justify-between text-sm">
                <span className="font-medium">{d.day}</span>
                <span className="font-semibold">{currency(d.amount)}</span>
              </div>
            ))}
            {daily.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">No daily data.</p>}
          </div>
          {detailTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest transactions</p>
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
            <Calendar className="size-3 inline mr-1 text-accent-foreground" /> Average daily spend: {currency(avg)} — {dailyAvg > avg ? "filtered period is above average." : "filtered period is below average."}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function TopCategorySheet({ open, onClose, txs, top, cats }: {
  open: boolean; onClose: () => void; txs: any[]; top: any; cats: any[];
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const topCatTxs = useMemo(() => filtered.filter((t: any) => t.amount < 0 && t.category === top?.category).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered, top]);
  const total = cats.reduce((s: number, c: any) => s + c.amount, 0);
  const topShare = top ? Math.round((top.amount / total) * 100) : 0;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><ShoppingBag className="size-4" /> Top Category details</SheetTitle>
            <SheetDescription>Details on your highest spending category.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Category</div>
              <div className="text-xl font-bold mt-0.5 capitalize">{top?.category ?? "—"}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Amount</div>
              <div className="text-xl font-bold mt-0.5">{top ? currency(top.amount) : "—"}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Share</div>
              <div className="text-xl font-bold mt-0.5">{topShare}%</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cats}>
                <defs><linearGradient id="topDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--success))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--success))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-15} textAnchor="end" height={50} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="amount" stroke="hsl(var(--success))" strokeWidth={2} fill="url(#topDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="divide-y divide-border">
            {cats.slice(0, 8).map((c: any) => (
              <div key={c.category} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg grid place-items-center text-[10px] font-bold" style={{ background: `${categoryColor(c.category as any)}20`, color: categoryColor(c.category as any) }}>{c.category.slice(0, 3).toUpperCase()}</div>
                  <span className={cn("font-medium capitalize", c.category === top?.category && "font-bold")}>{c.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{Math.round((c.amount / total) * 100)}%</span>
                  <span className="font-semibold">{currency(c.amount)}</span>
                </div>
              </div>
            ))}
          </div>
          {topCatTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest {top?.category} transactions</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {topCatTxs.slice(0, 15).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2">{new Date(t.date).toLocaleDateString()}</span></div>
                    <span className="font-semibold text-destructive">{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <ArrowUpRight className="size-3 inline mr-1 text-success" /> {top?.category ?? "—"} is your top category at {topShare}% of total spend ({top ? currency(top.amount) : "—"}).
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function WeekendShareSheet({ open, onClose, txs, ww, total }: {
  open: boolean; onClose: () => void; txs: any[]; ww: { weekend: number; weekday: number }; total: number;
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const detailTxs = useMemo(() => filtered.filter((t: any) => t.amount < 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);

  const weekendPct = ww.weekend + ww.weekday > 0 ? Math.round((ww.weekend / (ww.weekend + ww.weekday)) * 100) : 0;
  const weekdayPct = 100 - weekendPct;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><TrendingUp className="size-4" /> Weekend Share details</SheetTitle>
            <SheetDescription>Weekday vs weekend spending comparison.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Weekend</div>
              <div className="text-xl font-bold mt-0.5">{currency(ww.weekend, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Weekday</div>
              <div className="text-xl font-bold mt-0.5">{currency(ww.weekday, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="text-[10px] uppercase tracking-widest text-primary font-semibold">Weekend %</div>
              <div className="text-xl font-bold mt-0.5">{weekendPct}%</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { label: "Weekday", value: ww.weekday },
                { label: "Weekend", value: ww.weekend },
              ]}>
                <defs><linearGradient id="wwDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#wwDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Weekend spend</span><span className="font-semibold">{currency(ww.weekend, { compact: true })} ({weekendPct}%)</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Weekday spend</span><span className="font-semibold">{currency(ww.weekday, { compact: true })} ({weekdayPct}%)</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground">Weekend/weekday ratio</span><span className="font-semibold">{ww.weekday > 0 ? (ww.weekend / ww.weekday).toFixed(2) : "∞"}x</span></div>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${weekendPct}%` }} />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1"><span>Weekday {weekdayPct}%</span><span>Weekend {weekendPct}%</span></div>
          </div>
          {detailTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest transactions</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {detailTxs.slice(0, 15).map((t: any) => {
                  const d = new Date(t.date).getUTCDay();
                  const isWeekend = d === 0 || d === 6;
                  return (
                    <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                      <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2">{isWeekend ? "Weekend" : "Weekday"} · {new Date(t.date).toLocaleDateString()}</span></div>
                      <span className="font-semibold text-destructive">{currency(t.amount)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <TrendingUp className="size-3 inline mr-1 text-primary" /> {weekendPct > 40 ? "High weekend spending — consider meal prepping and planning to reduce weekend costs." : weekendPct > 25 ? "Moderate weekend spending within typical range." : "Low weekend spending — great discipline!"}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
