import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback, useEffect, useMemo } from "react";
import {
  Building2, Plus, CreditCard, Wallet, Landmark, TrendingUp,
  ChevronRight, Loader2, CheckCircle2, Search, Calendar,
  ArrowUpRight, ArrowDownRight, SlidersHorizontal, X,
} from "lucide-react";
import { currency } from "@/lib/finos-data";
import { useAccounts, useLinkAccount, useTransactions } from "@/lib/data-service";
import { SectionHeading } from "@/components/finos-ui";
import { cn } from "@/lib/utils";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import {
  AreaChart, Area, ResponsiveContainer, Tooltip as RTooltip,
} from "recharts";
import { useDebounce } from "@/hooks/use-debounce";
import { useRateLimit } from "@/hooks/use-rate-limit";

export const Route = createFileRoute("/accounts")({
  head: () => ({
    meta: [
      { title: "Accounts · SOICA finOS" },
      { name: "description", content: "All your accounts — checking, savings, credit, loans, investments." },
      { property: "og:title", content: "Accounts · SOICA finOS" },
      { property: "og:description", content: "Multi-bank view of your entire financial life." },
    ],
  }),
  component: AccountsPage,
});

const TYPE_ICON = {
  checking: Wallet, savings: Wallet, credit: CreditCard, loan: Landmark, investment: TrendingUp,
} as const;

const BANKS = [
  { id: "mockbank", name: "Mock Bank (OBIE)", desc: "Open banking sandbox · GBP", icon: Building2 },
  { id: "plaid", name: "Connect via Plaid", desc: "10,000+ banks (coming soon)", icon: Building2 },
  { id: "chase", name: "Chase", desc: "Checking, savings, credit", icon: Building2 },
  { id: "boa", name: "Bank of America", desc: "Checking, savings, credit", icon: Building2 },
  { id: "wells", name: "Wells Fargo", desc: "Checking, savings, credit", icon: Building2 },
  { id: "citi", name: "Citi", desc: "Checking, savings, credit", icon: Building2 },
  { id: "capitalone", name: "Capital One", desc: "Checking, savings, credit", icon: Building2 },
  { id: "amex", name: "American Express", desc: "Credit cards", icon: CreditCard },
  { id: "schwab", name: "Charles Schwab", desc: "Brokerage, checking", icon: TrendingUp },
];

function AccountsPage() {
  const { data: accounts = [] } = useAccounts();
  const linkAccountMut = useLinkAccount();
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [linking, setLinking] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [queryRaw, setQueryRaw] = useState("");
  const query = useDebounce(queryRaw, 300);
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d" | "custom">("30d");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  useEffect(() => {
    if (accounts.length > 0 && !accounts.find((a) => a.id === active)) {
      setActive(accounts[0].id);
    }
  }, [accounts, active]);

  const account = accounts.find((a) => a.id === active) ?? accounts[0] ?? null;

  const { data: allTxs = [] } = useTransactions();
  const nowMs = Date.now();

  const filteredByDate = useMemo(() => {
    if (!account) return [];
    const rows = allTxs.filter((t: { accountId: string }) => t.accountId === active);
    if (dateRange === "7d") return rows.filter((t: { date: string }) => nowMs - new Date(t.date).getTime() < 604800000);
    if (dateRange === "30d") return rows.filter((t: { date: string }) => nowMs - new Date(t.date).getTime() < 2592000000);
    if (dateRange === "90d") return rows.filter((t: { date: string }) => nowMs - new Date(t.date).getTime() < 7776000000);
    if (dateRange === "custom" && customStart && customEnd) {
      const s = new Date(customStart).getTime();
      const e = new Date(customEnd).getTime() + 86400000;
      return rows.filter((t: { date: string }) => { const d = new Date(t.date).getTime(); return d >= s && d <= e; });
    }
    return rows;
  }, [allTxs, active, dateRange, customStart, customEnd, nowMs, account]);

  const rows = useMemo(() => filteredByDate.sort((a: { date: string }, b: { date: string }) => +new Date(b.date) - +new Date(a.date)), [filteredByDate]);

  const inflow = useMemo(() => rows.filter((t: { amount: number }) => t.amount > 0).reduce((s: number, t: { amount: number }) => s + t.amount, 0), [rows]);
  const outflow = useMemo(() => Math.abs(rows.filter((t: { amount: number }) => t.amount < 0).reduce((s: number, t: { amount: number }) => s + t.amount, 0)), [rows]);

  const chartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of rows) {
      const day = t.date.slice(0, 10);
      map.set(day, (map.get(day) ?? 0) + Math.abs(t.amount));
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, amount]) => ({ day: day.slice(5), amount }));
  }, [rows]);

  const linkAccountRateLimited = useRateLimit(async (bankId: string) => {
    const nicknames = ["Everyday", "Savings", "Bills", "Holiday Fund", "Rainy Day", "Emergency"];
    const nickname = nicknames[Math.floor(Math.random() * nicknames.length)];
    return linkAccountMut.mutateAsync(nickname);
  }, 3, 60000);

  const linkAccount = useCallback(
    async (bankId: string) => {
      setLinking(bankId);
      setSuccess(null);
      try {
        const newAccount = await linkAccountRateLimited.call(bankId);
        if (!newAccount) {
          setSuccess("Rate limit reached. Please wait before linking another account.");
          setTimeout(() => setSuccess(null), 4000);
          return;
        }
        setActive(newAccount.id);
        setSuccess(`Connected ${newAccount.bank} — ${newAccount.name}`);
        setOpen(false);
        setTimeout(() => setSuccess(null), 4000);
      } catch (e) {
        console.error("Failed to link account:", e);
      } finally {
        setLinking(null);
      }
    },
    [linkAccountMut, linkAccountRateLimited],
  );

  const filteredAccounts = useMemo(() => {
    if (!query.trim()) return accounts;
    const q = query.toLowerCase();
    return accounts.filter((a) => a.bank.toLowerCase().includes(q) || a.name.toLowerCase().includes(q) || a.last4.includes(q));
  }, [accounts, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SectionHeading
        eyebrow="Accounts"
        title="All accounts"
        description="Every bank, card, loan, and investment — unified."
        right={
          <button
            onClick={() => setOpen(true)}
            className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"
          >
            <Plus className="size-4" /> Link account
          </button>
        }
      />

      {success && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border border-success/30 bg-success/10 text-success shadow-lg animate-in slide-in-from-right-2 fade-in-0">
          <CheckCircle2 className="size-5 shrink-0" />
          <span className="text-sm font-medium">{success}</span>
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md p-0">
          <div className="p-6 border-b border-border">
            <SheetHeader>
              <SheetTitle>Link a bank account</SheetTitle>
              <SheetDescription>Securely connect your bank or choose a specific institution.</SheetDescription>
            </SheetHeader>
          </div>
          <div className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
            {BANKS.map((b) => {
              const Icon = b.icon;
              const isLinking = linking === b.id;
              return (
                <button
                  key={b.id}
                  disabled={isLinking}
                  onClick={() => linkAccount(b.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/40 hover:bg-muted/30 transition-all text-left disabled:opacity-50"
                >
                  <div className="size-10 rounded-lg bg-primary/10 grid place-items-center shrink-0 text-primary">
                    {isLinking ? <Loader2 className="size-4 animate-spin" /> : <Icon className="size-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold">{b.name}</div>
                    <div className="text-xs text-muted-foreground">{b.desc}</div>
                  </div>
                  {!isLinking && <ChevronRight className="size-4 text-muted-foreground shrink-0" />}
                </button>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search accounts..."
            value={queryRaw}
            onChange={(e) => setQueryRaw(e.target.value)}
            className="w-full pl-9 pr-8 h-10 rounded-xl border border-border bg-card text-sm outline-none focus:border-primary transition-colors"
          />
          {queryRaw && (
            <button onClick={() => setQueryRaw("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="size-3.5" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {(["7d", "30d", "90d", "custom"] as const).map((r) => (
            <button key={r} onClick={() => setDateRange(r)} className={cn("px-3 py-1.5 rounded-lg font-semibold border transition-all", dateRange === r ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:border-primary/40")}>{r === "custom" ? <Calendar className="size-3 inline" /> : r}</button>
          ))}
        </div>
        {dateRange === "custom" && (
          <div className="flex items-center gap-2 text-xs">
            <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="h-9 px-3 rounded-lg border border-border bg-card text-xs outline-none focus:border-primary" />
            <span className="text-muted-foreground">—</span>
            <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="h-9 px-3 rounded-lg border border-border bg-card text-xs outline-none focus:border-primary" />
          </div>
        )}
        <SlidersHorizontal className="size-4 text-muted-foreground" />
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        <div className="space-y-2">
          {(["checking", "savings", "credit", "loan", "investment"] as const).map((type) => {
            const list = filteredAccounts.filter((a) => a.type === type);
            if (!list.length) return null;
            return (
              <div key={type}>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-1 py-2">{type}</p>
                {list.map((a) => {
                  const Icon = TYPE_ICON[a.type];
                  const isActive = a.id === active;
                  return (
                    <button
                      key={a.id}
                      onClick={() => setActive(a.id)}
                      className={cn("w-full p-3 rounded-xl border text-left transition-all mb-2", isActive ? "border-primary bg-primary/5 shadow-glow" : "border-border bg-card hover:border-primary/40")}
                    >
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-lg grid place-items-center shrink-0" style={{ background: `${a.color}20`, color: a.color }}>
                          <Icon className="size-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold truncate">{a.bank}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{a.name} · •••• {a.last4}</div>
                        </div>
                        <div className={cn("text-sm font-bold tabular-nums", a.balance < 0 && "text-destructive")}>{currency(a.balance, { compact: true })}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div className="space-y-6">
          {account ? (
            <>
              <div className="p-6 rounded-2xl border border-border shadow-card" style={{ background: `linear-gradient(135deg, ${account.color}20, transparent)` }}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest">
                      <Building2 className="size-3.5" /> {account.bank} · {account.type}
                    </div>
                    <div className="mt-1 text-2xl font-bold font-display">{account.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">Account •••• {account.last4}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Balance</div>
                    <div className={cn("text-4xl font-bold font-display tabular-nums", account.balance < 0 && "text-destructive")}>{currency(account.balance)}</div>
                    {account.limit && <div className="text-xs text-muted-foreground mt-1">of {currency(account.limit, { compact: true })} limit</div>}
                    {account.apr && <div className="text-xs text-muted-foreground mt-1">{account.apr}% APR</div>}
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-background/60">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Inflow ({dateRange})</div>
                    <div className="text-lg font-bold text-success">{currency(inflow)}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-background/60">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Outflow ({dateRange})</div>
                    <div className="text-lg font-bold text-destructive">{currency(outflow)}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-background/60">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Net</div>
                    <div className={cn("text-lg font-bold", inflow - outflow >= 0 ? "text-success" : "text-destructive")}>{currency(inflow - outflow)}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-background/60">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Transactions</div>
                    <div className="text-lg font-bold">{rows.length}</div>
                  </div>
                </div>
                {chartData.length > 1 && (
                  <div className="mt-4 h-20">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs><linearGradient id="acctArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={account.color} stopOpacity={0.3} /><stop offset="100%" stopColor={account.color} stopOpacity={0} /></linearGradient></defs>
                        <Area type="monotone" dataKey="amount" stroke={account.color} strokeWidth={2} fill="url(#acctArea)" />
                        <RTooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} formatter={(v: number) => currency(v)} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-bold font-display">Transactions ({rows.length})</h3>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <ArrowUpRight className="size-3 text-success" /> {currency(inflow)}
                    <ArrowDownRight className="size-3 text-destructive ml-2" /> {currency(outflow)}
                  </div>
                </div>
                <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
                  {rows.map((t: { id: string; merchant: string; category: string; amount: number; date: string }) => (
                    <div key={t.id} className="px-6 py-3 flex items-center justify-between text-sm hover:bg-muted/40">
                      <div>
                        <div className="font-medium">{t.merchant}</div>
                        <div className="text-xs text-muted-foreground capitalize">{t.category} · {new Date(t.date).toLocaleDateString()}</div>
                      </div>
                      <div className={cn("font-semibold tabular-nums", t.amount > 0 && "text-success")}>{currency(t.amount)}</div>
                    </div>
                  ))}
                  {rows.length === 0 && (
                    <div className="px-6 py-12 text-center text-sm text-muted-foreground">No transactions in this period.</div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="p-12 grid place-items-center text-muted-foreground">
              <Loader2 className="size-6 animate-spin mb-2" />
              <p className="text-sm">Loading accounts…</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
