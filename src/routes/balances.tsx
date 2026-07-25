import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useCallback, type ReactNode } from "react";
import { currency } from "@/lib/finos-data";
import { useAccounts, useLiveAnalytics, useTransactions } from "@/lib/data-service";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { cn } from "@/lib/utils";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { Wallet, CreditCard, TrendingUp, Scale, Loader2, BarChart3, PieChart as PieIcon, Activity, MousePointer2, Filter, Search, X, Clock, ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { useDebounce } from "@/hooks/use-debounce";
import { FilterBar } from "@/components/filter-bar";

export const Route = createFileRoute("/balances")({
  head: () => ({
    meta: [
      { title: "Balances · SOICA finOS" },
      { name: "description", content: "Live balances across every linked account." },
      { property: "og:title", content: "Balances · SOICA finOS" },
      { property: "og:description", content: "Assets, liabilities, and net worth in real time." },
    ],
  }),
  component: BalancesPage,
});

type DetailKind = "netWorth" | "totalAssets" | "totalDebt" | "liquid";

type ChartMode = "pie" | "area" | "bar";

function BalancesPage() {
  const { data: accounts = [] } = useAccounts();
  const { data: txs = [] } = useTransactions();
  const live = useLiveAnalytics();
  const [chartMode, setChartMode] = useState<ChartMode>("pie");
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d">("30d");
  const [sortBy, setSortBy] = useState<"name" | "balance" | "type">("balance");
  const [detail, setDetail] = useState<DetailKind | null>(null);

  const data = useMemo(() => {
    let list = accounts.map((a) => ({
      name: a.bank + " · " + a.name,
      value: Math.abs(a.balance),
      color: a.color,
      negative: a.balance < 0,
      rawBalance: a.balance,
      bank: a.bank,
      last4: a.last4,
      type: a.type,
    }));
    if (sortBy === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "balance") list.sort((a, b) => Math.abs(b.rawBalance) - Math.abs(a.rawBalance));
    if (sortBy === "type") {
      const typeOrder: Record<string, number> = { checking: 0, savings: 1, investment: 2, credit: 3, loan: 4 };
      list.sort((a, b) => (typeOrder[a.type] ?? 5) - (typeOrder[b.type] ?? 5));
    }
    return list;
  }, [accounts, sortBy]);

  const assets = accounts.filter((a) => a.balance >= 0).reduce((s, a) => s + a.balance, 0);
  const liabilities = Math.abs(accounts.filter((a) => a.balance < 0).reduce((s, a) => s + a.balance, 0));

  const checkingAccts = accounts.filter((a) => a.type === "checking");
  const savingsAccts = accounts.filter((a) => a.type === "savings");
  const debtAccts = accounts.filter((a) => a.type === "credit" || a.type === "loan");

  const checkingTotal = checkingAccts.reduce((s, a) => s + a.balance, 0);
  const savingsTotal = savingsAccts.reduce((s, a) => s + a.balance, 0);
  const investTotal = accounts.filter((a) => a.type === "investment").reduce((s, a) => s + a.balance, 0);

  const rangeLabel = dateRange === "7d" ? "7 days" : dateRange === "30d" ? "30 days" : "90 days";

  const openDetail = useCallback((kind: DetailKind) => setDetail(kind), []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading
        eyebrow="Accounts"
        title="Balances"
        description="Real-time snapshot across every linked account."
      />

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1.5 text-xs">
          {(["7d", "30d", "90d"] as const).map((r) => (
            <button key={r} onClick={() => setDateRange(r)} className={cn("px-3 py-1.5 rounded-lg font-semibold border transition-all", dateRange === r ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:border-primary/40")}>{r}</button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-border p-0.5">
          {([{ mode: "pie", icon: PieIcon }, { mode: "area", icon: Activity }, { mode: "bar", icon: BarChart3 }] as const).map(({ mode, icon: Icon }) => (
            <button key={mode} onClick={() => setChartMode(mode)} className={cn("p-1.5 rounded-md transition-all", chartMode === mode ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground")}><Icon className="size-4" /></button>
          ))}
        </div>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="h-9 px-3 rounded-lg border border-border bg-card text-xs font-semibold outline-none focus:border-primary">
          <option value="balance">Sort: Balance</option>
          <option value="name">Sort: Name</option>
          <option value="type">Sort: Type</option>
        </select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <CardBtn kind="netWorth" label="Net Worth" tone="primary" icon={<Scale className="size-5" />} value={currency(live.netWorth, { compact: true })} sub={`${accounts.length} accounts`} open={openDetail} />
        <CardBtn kind="totalAssets" label="Total Assets" tone="success" icon={<TrendingUp className="size-5" />} value={currency(assets, { compact: true })} open={openDetail} />
        <CardBtn kind="totalDebt" label="Total Debt" tone="accent" icon={<CreditCard className="size-5" />} value={currency(live.totalDebt, { compact: true })} open={openDetail} />
        <CardBtn kind="liquid" label="Liquid" tone="muted" icon={<Wallet className="size-5" />} value={currency(live.totalLiquidity, { compact: true })} sub="Checking + savings" open={openDetail} />
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 p-6 bg-card border border-border rounded-xl shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold font-display">Allocation</h2>
            <span className="text-[10px] text-muted-foreground uppercase">{chartMode} view · {rangeLabel}</span>
          </div>
          {chartMode === "pie" && (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data} innerRadius={50} outerRadius={100} paddingAngle={2} dataKey="value">
                    {data.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          {chartMode === "area" && (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>{data.map((d, i) => <linearGradient key={i} id={`area-${i}`}><stop offset="0%" stopColor={d.color} stopOpacity={0.4} /><stop offset="100%" stopColor={d.color} stopOpacity={0} /></linearGradient>)}</defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-20} textAnchor="end" height={60} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill="hsl(var(--primary))" fillOpacity={0.15} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          {chartMode === "bar" && (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-20} textAnchor="end" height={60} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                  {data.map((d, i) => <Bar key={i} dataKey="value" fill={d.color} radius={[4, 4, 0, 0]} />)}
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
            <span>Assets: <span className="font-semibold text-success">{currency(assets)}</span></span>
            <span>Liabilities: <span className="font-semibold text-destructive">{currency(liabilities)}</span></span>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-3">
          {data.map((a) => {
            const Icon = a.type === "credit" ? CreditCard : a.type === "investment" ? TrendingUp : a.type === "loan" ? CreditCard : Wallet;
            return (
              <div key={a.bank + a.last4} className="p-4 bg-card border border-border rounded-xl flex items-center gap-4 hover:border-primary/40 transition-all">
                <div className="size-10 rounded-xl grid place-items-center shrink-0" style={{ background: `${a.color}20` }}>
                  <Icon className="size-5" style={{ color: a.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{a.bank} · {a.name.split(" · ")[1] ?? a.name}</p>
                  <p className="text-xs text-muted-foreground">•••• {a.last4} · {a.type}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className={cn("font-bold tabular-nums", a.negative && "text-destructive")}>{currency(a.rawBalance)}</p>
                </div>
              </div>
            );
          })}
          {accounts.length === 0 && (
            <div className="p-10 text-center text-muted-foreground">
              <Loader2 className="size-6 mx-auto mb-2 animate-spin" />
              <p className="text-sm">Loading accounts…</p>
            </div>
          )}
        </div>
      </div>

      <NetWorthSheet open={detail === "netWorth"} onClose={() => setDetail(null)} txs={txs} accounts={accounts} netWorth={live.netWorth} assets={assets} liabilities={liabilities} />
      <TotalAssetsSheet open={detail === "totalAssets"} onClose={() => setDetail(null)} txs={txs} accounts={accounts} assets={assets} checkingTotal={checkingTotal} savingsTotal={savingsTotal} investTotal={investTotal} />
      <TotalDebtSheet open={detail === "totalDebt"} onClose={() => setDetail(null)} txs={txs} accounts={accounts} totalDebt={live.totalDebt} debtAccts={debtAccts} />
      <LiquidSheet open={detail === "liquid"} onClose={() => setDetail(null)} txs={txs} accounts={accounts} totalLiquidity={live.totalLiquidity} checkingTotal={checkingTotal} savingsTotal={savingsTotal} />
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

function NetWorthSheet({ open, onClose, txs, accounts, netWorth, assets, liabilities }: {
  open: boolean; onClose: () => void; txs: any[]; accounts: any[]; netWorth: number; assets: number; liabilities: number;
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const ratio = liabilities > 0 ? (assets / liabilities).toFixed(2) : "∞";

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><Scale className="size-4" /> Net Worth details</SheetTitle>
            <SheetDescription>Asset vs liability comparison and net worth breakdown.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="text-[10px] uppercase tracking-widest text-primary font-semibold">Net Worth</div>
              <div className="text-xl font-bold mt-0.5">{currency(netWorth, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Assets</div>
              <div className="text-xl font-bold mt-0.5">{currency(assets, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-destructive/5 border border-destructive/20">
              <div className="text-[10px] uppercase tracking-widest text-destructive font-semibold">Liabilities</div>
              <div className="text-xl font-bold mt-0.5">{currency(liabilities, { compact: true })}</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { label: "Assets", value: assets },
                { label: "Liabilities", value: -liabilities },
                { label: "Net Worth", value: netWorth },
              ]}>
                <defs>
                  <linearGradient id="nwDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#nwDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between p-3 rounded-lg bg-success/5 border border-success/20"><span className="text-muted-foreground">Total Assets</span><span className="font-semibold text-success">{currency(assets, { compact: true })}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20"><span className="text-muted-foreground">Total Liabilities</span><span className="font-semibold text-destructive">{currency(liabilities, { compact: true })}</span></div>
            <div className="flex justify-between p-3 rounded-lg bg-primary/5 border border-primary/20"><span className="text-muted-foreground">Asset/Liability Ratio</span><span className="font-semibold">{ratio}x</span></div>
          </div>
          <div className="divide-y divide-border">
            {accounts.filter((a) => a.balance >= 0).map((a: any) => (
              <div key={a.id} className="py-2.5 flex items-center justify-between text-sm">
                <span className="font-medium">{a.bank} · {a.name}</span>
                <span className="font-semibold text-success">{currency(a.balance)}</span>
              </div>
            ))}
            {accounts.filter((a) => a.balance < 0).map((a: any) => (
              <div key={a.id} className="py-2.5 flex items-center justify-between text-sm">
                <span className="font-medium">{a.bank} · {a.name}</span>
                <span className="font-semibold text-destructive">{currency(a.balance)}</span>
              </div>
            ))}
          </div>
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <Scale className="size-3 inline mr-1 text-primary" /> {netWorth > 0 ? `Net worth is positive — assets exceed liabilities by ${currency(netWorth, { compact: true })}.` : "Net worth is negative — consider a debt reduction plan."}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function TotalAssetsSheet({ open, onClose, txs, accounts, assets, checkingTotal, savingsTotal, investTotal }: {
  open: boolean; onClose: () => void; txs: any[]; accounts: any[]; assets: number; checkingTotal: number; savingsTotal: number; investTotal: number;
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);

  const assetTypes = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of accounts) { if (a.balance >= 0) map.set(a.type, (map.get(a.type) ?? 0) + a.balance); }
    return [...map.entries()].map(([type, amount]) => ({ type, amount: Math.round(amount) })).sort((a, b) => b.amount - a.amount);
  }, [accounts]);

  const assetTxs = useMemo(() => filtered.filter((t: any) => t.amount > 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><TrendingUp className="size-4" /> Total Assets details</SheetTitle>
            <SheetDescription>Asset allocation by type and account.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Total</div>
              <div className="text-xl font-bold mt-0.5">{currency(assets, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Accounts</div>
              <div className="text-xl font-bold mt-0.5">{assetTypes.length} types</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Top type</div>
              <div className="text-xl font-bold mt-0.5 capitalize">{assetTypes[0]?.type ?? "—"}</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={assetTypes}>
                <defs><linearGradient id="astDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--success))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--success))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="type" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="amount" stroke="hsl(var(--success))" strokeWidth={2} fill="url(#astDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="divide-y divide-border">
            {assetTypes.map((s) => (
              <div key={s.type} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg bg-success/10 grid place-items-center text-success text-[10px] font-bold uppercase">{s.type.slice(0, 2)}</div>
                  <span className="font-medium capitalize">{s.type}</span>
                </div>
                <span className="font-semibold">{currency(s.amount)}</span>
              </div>
            ))}
          </div>
          {assetTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest income</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {assetTxs.slice(0, 15).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2">{new Date(t.date).toLocaleDateString()}</span></div>
                    <span className="font-semibold text-success">{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <TrendingUp className="size-3 inline mr-1 text-success" /> Checking: {currency(checkingTotal, { compact: true })} · Savings: {currency(savingsTotal, { compact: true })} · Investments: {currency(investTotal, { compact: true })}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function TotalDebtSheet({ open, onClose, txs, accounts, totalDebt, debtAccts }: {
  open: boolean; onClose: () => void; txs: any[]; accounts: any[]; totalDebt: number; debtAccts: any[];
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const debtTxs = useMemo(() => filtered.filter((t: any) => t.amount < 0).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><CreditCard className="size-4" /> Total Debt details</SheetTitle>
            <SheetDescription>Debt by account with APR information.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-destructive/5 border border-destructive/20">
              <div className="text-[10px] uppercase tracking-widest text-destructive font-semibold">Total Debt</div>
              <div className="text-xl font-bold mt-0.5">{currency(totalDebt, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Accounts</div>
              <div className="text-xl font-bold mt-0.5">{debtAccts.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Avg APR</div>
              <div className="text-xl font-bold mt-0.5">{debtAccts.length > 0 ? `${(debtAccts.reduce((s: number, a: any) => s + (a.apr ?? 0), 0) / debtAccts.length).toFixed(1)}%` : "—"}</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={debtAccts.map((a: any) => ({ name: `${a.bank} · ${a.name}`, value: Math.abs(a.balance) }))}>
                <defs><linearGradient id="debtDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--destructive))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--destructive))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-15} textAnchor="end" height={50} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--destructive))" strokeWidth={2} fill="url(#debtDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="divide-y divide-border">
            {debtAccts.map((a: any) => (
              <div key={a.id} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg bg-destructive/10 grid place-items-center text-destructive text-[10px] font-bold">{a.bank.slice(0, 2).toUpperCase()}</div>
                  <div><span className="font-medium">{a.bank} · {a.name}</span>{a.apr ? <span className="text-xs text-muted-foreground ml-2">{a.apr}% APR</span> : null}</div>
                </div>
                <span className="font-semibold text-destructive">{currency(a.balance)}</span>
              </div>
            ))}
          </div>
          {debtTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest payments</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {debtTxs.slice(0, 15).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2">{new Date(t.date).toLocaleDateString()}</span></div>
                    <span className="font-semibold text-destructive">{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <ArrowDownRight className="size-3 inline mr-1 text-destructive" /> Highest APR: {debtAccts.sort((a: any, b: any) => (b.apr ?? 0) - (a.apr ?? 0))[0]?.bank ?? "—"} ({debtAccts.sort((a: any, b: any) => (b.apr ?? 0) - (a.apr ?? 0))[0]?.apr ?? "—"}%)
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function LiquidSheet({ open, onClose, txs, accounts, totalLiquidity, checkingTotal, savingsTotal }: {
  open: boolean; onClose: () => void; txs: any[]; accounts: any[]; totalLiquidity: number; checkingTotal: number; savingsTotal: number;
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const liquidTxs = useMemo(() => filtered.sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><Wallet className="size-4" /> Liquid details</SheetTitle>
            <SheetDescription>Checking vs savings breakdown.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Liquid</div>
              <div className="text-xl font-bold mt-0.5">{currency(totalLiquidity, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="text-[10px] uppercase tracking-widest text-primary font-semibold">Checking</div>
              <div className="text-xl font-bold mt-0.5">{currency(checkingTotal, { compact: true })}</div>
            </div>
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Savings</div>
              <div className="text-xl font-bold mt-0.5">{currency(savingsTotal, { compact: true })}</div>
            </div>
          </div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { label: "Checking", value: checkingTotal },
                { label: "Savings", value: savingsTotal },
              ]}>
                <defs><linearGradient id="liqDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(n) => `$${(n / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#liqDtl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="divide-y divide-border">
            {accounts.filter((a) => a.type === "checking" || a.type === "savings").map((a: any) => (
              <div key={a.id} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg grid place-items-center text-[10px] font-bold" style={{ background: `${a.color}20`, color: a.color }}>{a.type === "checking" ? "CH" : "SV"}</div>
                  <div><span className="font-medium">{a.bank} · {a.name}</span><span className="text-xs text-muted-foreground ml-2 capitalize">({a.type})</span></div>
                </div>
                <span className="font-semibold">{currency(a.balance)}</span>
              </div>
            ))}
          </div>
          {liquidTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest transactions</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {liquidTxs.slice(0, 15).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2">{new Date(t.date).toLocaleDateString()}</span></div>
                    <span className={cn("font-semibold", t.amount >= 0 ? "text-success" : "text-destructive")}>{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <Wallet className="size-3 inline mr-1 text-primary" /> Savings ratio: {totalLiquidity > 0 ? `${Math.round((savingsTotal / totalLiquidity) * 100)}%` : "—"} of liquid assets in savings.
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
