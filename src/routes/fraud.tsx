import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useCallback, type ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccounts, useTransactions, useLiveAnalytics } from "@/lib/data-service";
import { currency } from "@/lib/finos-data";
import { SectionHeading, StatCard } from "@/components/finos-ui";
import { cn } from "@/lib/utils";
import {
  Shield, AlertTriangle, CheckCircle2, Eye, TrendingUp, TrendingDown, Minus, Loader2,
  MousePointer2, Filter, Search, X, Clock, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { useDebounce } from "@/hooks/use-debounce";
import { useRateLimit } from "@/hooks/use-rate-limit";
import { FilterBar } from "@/components/filter-bar";

export const Route = createFileRoute("/fraud")({
  head: () => ({ meta: [
    { title: "Fraud Detection · SOICA finOS" },
    { name: "description", content: "ML-powered fraud detection with adaptive anomaly scoring." },
  ]}),
  component: FraudPage,
});

type DetailKind = "shield" | "highRisk" | "underReview" | "weeklyTrend";

const TrendIcon = ({ trend }: { trend: "up" | "down" | "stable" }) =>
  trend === "up" ? <TrendingUp className="size-4 text-destructive" />
  : trend === "down" ? <TrendingDown className="size-4 text-success" />
  : <Minus className="size-4 text-muted-foreground" />;

function FraudPage() {
  const { data: accounts = [] } = useAccounts();
  const { data: txs = [] } = useTransactions();

  const fraudRateLimit = useRateLimit(async () => {
    const { detectFraud } = await import("@/lib/ml.functions");
    return detectFraud({ data: {
      userId: "demo-user",
      transactions: txs.map((t) => ({
        id: t.id,
        amount: Math.abs(t.amount),
        merchant: t.merchant,
        category: t.category,
        hour: new Date(t.date).getHours(),
        date: t.date,
      })),
    }});
  }, 3, 60000);

  const qk = useMemo(() => ["fraud-detection", accounts.length, txs.length] as const, [accounts.length, txs.length]);
  const { data: fraudData, isLoading } = useQuery({
    queryKey: qk,
    queryFn: () => fraudRateLimit.call() ?? Promise.resolve(null),
    enabled: txs.length > 0,
  });
  const [detail, setDetail] = useState<DetailKind | null>(null);

  // Review decisions persist in the Python engine; update the cache in place so a
  // click doesn't burn one of the 3/min scoring calls on a refetch.
  const qc = useQueryClient();
  const review = useMutation({
    mutationFn: async ({ alertId, status }: { alertId: string; status: "reviewed" | "dismissed" }) => {
      const { reviewFraudAlert } = await import("@/lib/ml.functions");
      return reviewFraudAlert({ data: { userId: "demo-user", alertId, status } });
    },
    onMutate: ({ alertId, status }) => {
      qc.setQueryData(qk, (old: any) =>
        old ? { ...old, alerts: old.alerts.map((a: any) => a.id === alertId ? { ...a, status, reviewedAt: new Date().toISOString() } : a) } : old,
      );
    },
  });

  const openAlerts = useMemo(() => (fraudData?.alerts ?? []).filter((a) => a.status === "open"), [fraudData]);
  const highRisk = useMemo(() => openAlerts.filter((a) => a.score > 0.7), [openAlerts]);
  const medRisk = useMemo(() => openAlerts.filter((a) => a.score > 0.4 && a.score <= 0.7), [openAlerts]);

  const openDetail = useCallback((kind: DetailKind) => setDetail(kind), []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <SectionHeading eyebrow="Security" title="Fraud Detection" description="ML-powered anomaly detection scoring every transaction in real time." />
        {fraudData && (
          <span
            title={fraudData.engine === "python" ? "Scored by py/fraud_service.py" : "Python engine offline — run: npm run fraud"}
            className={cn(
              "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
              fraudData.engine === "python"
                ? "bg-success/10 text-success border-success/20"
                : "bg-muted text-muted-foreground border-border",
            )}
          >
            {fraudData.engine === "python" ? "Python engine" : "TS fallback"}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <CardBtn kind="shield" label="Shield status" value={fraudData ? "Active" : "Monitoring"} tone="success" icon={<Shield className="size-5" />} sub={fraudData ? `${fraudData.stats.totalScored} transactions scored` : "Waiting for data"} open={openDetail} />
        <CardBtn kind="highRisk" label="High-risk" value={String(highRisk.length)} tone="accent" icon={<AlertTriangle className="size-5" />} sub={fraudData ? `Avg score ${(fraudData.stats.avgScore * 100).toFixed(0)}%` : ""} open={openDetail} />
        <CardBtn kind="underReview" label="Under review" value={String(medRisk.length)} tone="muted" icon={<Eye className="size-5" />} sub={fraudData ? `${fraudData.stats.dailyCount} today` : ""} open={openDetail} />
        <CardBtn kind="weeklyTrend" label="Weekly trend" value={fraudData ? fraudData.stats.weeklyTrend : "Stable"} tone="primary" icon={<TrendIcon trend={fraudData?.stats.weeklyTrend ?? "stable"} />} sub={fraudData ? `Top: ${fraudData.stats.topReason.slice(0, 20)}` : ""} open={openDetail} />
      </div>

      {fraudData && fraudData.stats.topSignals.length > 0 && (
        <div className="p-5 bg-card border border-border rounded-xl">
          <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-3">Top Triggering Signals</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {fraudData.stats.topSignals.slice(0, 4).map((s) => (
              <div key={s.name} className="text-center">
                <p className="text-lg font-bold font-display">{s.count}</p>
                <p className="text-[10px] text-muted-foreground uppercase mt-0.5">{s.name.replace(/_/g, " ")}</p>
                <div className="mt-1 h-1 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, s.totalWeight * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isLoading && (
        <div className="p-12 text-center text-muted-foreground">
          <Loader2 className="size-6 mx-auto mb-2 animate-spin" />
          <p className="text-sm">Analyzing transactions with anomaly detection...</p>
        </div>
      )}

      {!isLoading && openAlerts.length === 0 && (
        <div className="p-12 text-center">
          <CheckCircle2 className="size-10 mx-auto mb-3 text-success" />
          <p className="font-semibold">All clear</p>
          <p className="text-sm text-muted-foreground">No suspicious activity detected across your {accounts.length} account{accounts.length !== 1 ? "s" : ""}.</p>
        </div>
      )}

      <div className="space-y-3">
        {openAlerts.map((alert) => (
          <div key={alert.id} className="p-5 bg-card border border-border rounded-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className={"size-10 rounded-xl grid place-items-center shrink-0 " + (alert.score > 0.7 ? "bg-destructive/10" : "bg-accent/10")}>
                  <AlertTriangle className={"size-5 " + (alert.score > 0.7 ? "text-destructive" : "text-accent-foreground")} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold">{alert.merchant}</p>
                    <span className={"px-2 py-0.5 rounded text-[10px] font-bold " + (alert.score > 0.7 ? "bg-destructive/10 text-destructive" : "bg-accent/10 text-accent-foreground")}>
                      {(alert.score * 100).toFixed(0)}% risk
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{currency(alert.amount)} · {new Date(alert.date).toLocaleString()}</p>
                  {alert.reason && (
                    <ul className="mt-2 space-y-1">
                      {alert.reason.split(";").map((r, i) => (
                        <li key={i} className="text-[11px] text-muted-foreground flex items-start gap-1.5">
                          <span className="text-destructive mt-0.5">▶</span> {r.trim()}
                        </li>
                      ))}
                    </ul>
                  )}
                  <details className="mt-2">
                    <summary className="text-[10px] text-muted-foreground cursor-pointer hover:text-foreground">Signals</summary>
                    <div className="mt-1 space-y-0.5">
                      {alert.signals.map((s, i) => (
                        <p key={i} className="text-[10px] text-muted-foreground font-mono">
                          {s.name}: {s.value.toFixed(2)} / threshold {s.threshold}
                        </p>
                      ))}
                    </div>
                  </details>
                </div>
              </div>
              <div className="shrink-0 flex flex-col gap-1.5">
                <button
                  onClick={() => review.mutate({ alertId: alert.id, status: "reviewed" })}
                  disabled={review.isPending}
                  className="h-8 px-3 rounded-lg bg-destructive/10 text-destructive text-xs font-semibold hover:bg-destructive/20 transition-colors disabled:opacity-50"
                >
                  Confirm fraud
                </button>
                <button
                  onClick={() => review.mutate({ alertId: alert.id, status: "dismissed" })}
                  disabled={review.isPending}
                  className="h-8 px-3 rounded-lg bg-muted text-muted-foreground text-xs font-semibold hover:bg-muted/70 transition-colors disabled:opacity-50"
                >
                  Not fraud
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-accent/10 to-transparent border border-accent/20">
        <p className="text-xs uppercase tracking-widest text-accent-foreground font-semibold">How it works</p>
        <p className="mt-2 text-sm text-muted-foreground">
          A Python engine (<code className="text-foreground">py/fraud_service.py</code>) scores every transaction on{" "}
          <strong className="text-foreground">9 statistical signals</strong>: amount deviation (z-score),
          merchant novelty, duplicate-charge detection, high-amount ratio, transaction-hour anomaly,
          rare merchant, spend velocity, unusual weekend activity, and category deviation. Each
          transaction is scored against a baseline built from every <em>other</em> transaction, so a
          first-time merchant actually reads as new. The alerting bar adapts as your history grows.
        </p>
      </div>

      <ShieldSheet open={detail === "shield"} onClose={() => setDetail(null)} fraudData={fraudData} txs={txs} />
      <HighRiskSheet open={detail === "highRisk"} onClose={() => setDetail(null)} alerts={highRisk} fraudData={fraudData} />
      <UnderReviewSheet open={detail === "underReview"} onClose={() => setDetail(null)} alerts={medRisk} fraudData={fraudData} />
      <WeeklyTrendSheet open={detail === "weeklyTrend"} onClose={() => setDetail(null)} fraudData={fraudData} />
    </div>
  );
}

function CardBtn({ kind, label, value, icon, tone, bar, open, sub }: {
  kind: DetailKind; label: string; value: ReactNode; icon?: ReactNode; tone: "success"|"accent"|"muted"|"primary"; bar?: number; open: (k: DetailKind) => void; sub?: ReactNode;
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

function ShieldSheet({ open, onClose, fraudData, txs }: {
  open: boolean; onClose: () => void; fraudData: any; txs: any[];
}) {
  const { dateRange, setDateRange, search, setSearch, filtered } = useDetailFilter(txs);
  const shieldTxs = useMemo(() => filtered.sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date)), [filtered]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><Shield className="size-4" /> Shield status details</SheetTitle>
            <SheetDescription>Recent scoring activity and coverage.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="p-4">
          <FilterBar dateRange={dateRange} onDateRangeChange={setDateRange} search={search} onSearchChange={setSearch} />
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-success/5 border border-success/20">
              <div className="text-[10px] uppercase tracking-widest text-success font-semibold">Status</div>
              <div className="text-xl font-bold mt-0.5">{fraudData ? "Active" : "Monitoring"}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Scored</div>
              <div className="text-xl font-bold mt-0.5">{fraudData?.stats.totalScored ?? 0}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Avg score</div>
              <div className="text-xl font-bold mt-0.5">{fraudData ? `${(fraudData.stats.avgScore * 100).toFixed(0)}%` : "—"}</div>
            </div>
          </div>
          {fraudData && fraudData.stats.topSignals.length > 0 && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={fraudData.stats.topSignals}>
                  <defs><linearGradient id="shieldDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--success))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--success))" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-15} textAnchor="end" height={50} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="count" stroke="hsl(var(--success))" strokeWidth={2} fill="url(#shieldDtl)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="divide-y divide-border">
            {fraudData?.stats.topSignals.map((s: any) => (
              <div key={s.name} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg bg-success/10 grid place-items-center text-success text-[10px] font-bold">{s.count}</div>
                  <span className="font-medium capitalize">{s.name.replace(/_/g, " ")}</span>
                </div>
                <span className="font-semibold">{(s.totalWeight * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
          {shieldTxs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="size-3" /> Latest transactions</p>
              <div className="divide-y divide-border max-h-48 overflow-y-auto">
                {shieldTxs.slice(0, 15).map((t: any) => (
                  <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                    <div><span className="font-medium">{t.merchant}</span><span className="text-muted-foreground ml-2">{new Date(t.date).toLocaleDateString()}</span></div>
                    <span className="font-semibold">{currency(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <Shield className="size-3 inline mr-1 text-success" /> {fraudData ? `${fraudData.stats.totalScored} transactions scored with avg risk ${(fraudData.stats.avgScore * 100).toFixed(0)}%` : "Monitoring enabled — waiting for transaction data."}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function HighRiskSheet({ open, onClose, alerts }: {
  open: boolean; onClose: () => void; alerts: any[]; fraudData: any;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><AlertTriangle className="size-4" /> High-risk details</SheetTitle>
            <SheetDescription>High-risk alerts requiring immediate attention.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-destructive/5 border border-destructive/20">
              <div className="text-[10px] uppercase tracking-widest text-destructive font-semibold">High-risk</div>
              <div className="text-xl font-bold mt-0.5">{alerts.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Max score</div>
              <div className="text-xl font-bold mt-0.5">{alerts.length > 0 ? `${(Math.max(...alerts.map((a) => a.score)) * 100).toFixed(0)}%` : "—"}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Avg amount</div>
              <div className="text-xl font-bold mt-0.5">{alerts.length > 0 ? currency(alerts.reduce((s: number, a: any) => s + Math.abs(a.amount), 0) / alerts.length) : "—"}</div>
            </div>
          </div>
          <div className="divide-y divide-border">
            {alerts.map((a: any) => (
              <div key={a.id} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg bg-destructive/10 grid place-items-center text-destructive text-[10px] font-bold">{a.merchant.slice(0, 2).toUpperCase()}</div>
                  <div>
                    <span className="font-medium">{a.merchant}</span>
                    <span className="text-xs text-muted-foreground ml-2">{(a.score * 100).toFixed(0)}% risk</span>
                  </div>
                </div>
                <span className="font-semibold text-destructive">{currency(a.amount)}</span>
              </div>
            ))}
            {alerts.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">No high-risk alerts.</p>}
          </div>
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <AlertTriangle className="size-3 inline mr-1 text-destructive" /> {alerts.length > 0 ? `${alerts.length} high-risk alert(s) — review immediately.` : "All clear — no high-risk activity detected."}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function UnderReviewSheet({ open, onClose, alerts }: {
  open: boolean; onClose: () => void; alerts: any[]; fraudData: any;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><Eye className="size-4" /> Under review details</SheetTitle>
            <SheetDescription>Medium-risk alerts being monitored.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-accent/5 border border-accent/20">
              <div className="text-[10px] uppercase tracking-widest text-accent-foreground font-semibold">Under review</div>
              <div className="text-xl font-bold mt-0.5">{alerts.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Avg score</div>
              <div className="text-xl font-bold mt-0.5">{alerts.length > 0 ? `${(alerts.reduce((s: number, a: any) => s + a.score, 0) / alerts.length * 100).toFixed(0)}%` : "—"}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Total amount</div>
              <div className="text-xl font-bold mt-0.5">{alerts.length > 0 ? currency(alerts.reduce((s: number, a: any) => s + Math.abs(a.amount), 0), { compact: true }) : "—"}</div>
            </div>
          </div>
          <div className="divide-y divide-border">
            {alerts.map((a: any) => (
              <div key={a.id} className="py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="size-7 rounded-lg bg-accent/10 grid place-items-center text-accent-foreground text-[10px] font-bold">{a.merchant.slice(0, 2).toUpperCase()}</div>
                  <div>
                    <span className="font-medium">{a.merchant}</span>
                    <span className="text-xs text-muted-foreground ml-2">{(a.score * 100).toFixed(0)}% risk</span>
                  </div>
                </div>
                <span className="font-semibold">{currency(a.amount)}</span>
              </div>
            ))}
            {alerts.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">No items under review.</p>}
          </div>
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <Eye className="size-3 inline mr-1 text-accent-foreground" /> {alerts.length > 0 ? `${alerts.length} alert(s) under review — monitoring for escalation.` : "No medium-risk activity to review."}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function WeeklyTrendSheet({ open, onClose, fraudData }: {
  open: boolean; onClose: () => void; fraudData: any;
}) {
  const trendChart = useMemo(() => {
    if (!fraudData?.alerts) return [];
    const map = new Map<string, number>();
    for (const a of fraudData.alerts) {
      const d = a.date.slice(0, 10);
      map.set(d, (map.get(d) ?? 0) + 1);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({ date, count }));
  }, [fraudData]);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 overflow-y-auto">
        <div className="p-6 border-b border-border sticky top-0 bg-card z-10">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><TrendingUp className="size-4" /> Weekly trend details</SheetTitle>
            <SheetDescription>Alert frequency over time.</SheetDescription>
          </SheetHeader>
        </div>
        <div className="px-6 pb-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="text-[10px] uppercase tracking-widest text-primary font-semibold">Trend</div>
              <div className="text-xl font-bold mt-0.5 capitalize">{fraudData?.stats.weeklyTrend ?? "Stable"}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Total alerts</div>
              <div className="text-xl font-bold mt-0.5">{fraudData?.alerts?.length ?? 0}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Days</div>
              <div className="text-xl font-bold mt-0.5">{trendChart.length}</div>
            </div>
          </div>
          {trendChart.length > 0 && (
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendChart}>
                  <defs><linearGradient id="trendDtl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-15} textAnchor="end" height={50} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#trendDtl)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="divide-y divide-border">
            {trendChart.map((d) => (
              <div key={d.date} className="py-2.5 flex items-center justify-between text-sm">
                <span className="font-medium">{new Date(d.date).toLocaleDateString()}</span>
                <span className="font-semibold">{d.count} alert{d.count !== 1 ? "s" : ""}</span>
              </div>
            ))}
          </div>
          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
            <TrendingUp className="size-3 inline mr-1 text-primary" /> {fraudData?.stats.weeklyTrend === "up" ? "Alert frequency is increasing — stay vigilant." : fraudData?.stats.weeklyTrend === "down" ? "Alert frequency is decreasing — good trend." : "Alert frequency is stable."}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
