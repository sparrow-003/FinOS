import { createFileRoute } from "@tanstack/react-router";
import { useAccounts, useTransactions, useDataSource } from "@/lib/data-service";
import { SectionHeading } from "@/components/finos-ui";
import { FileText, Download, Calendar, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { downloadCsv, csvSize, slug, txRows, accountRows, categoryRows, subscriptionRows, monthlyRows } from "@/lib/export";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [
    { title: "Reports · SOICA finOS" },
    { name: "description", content: "Reports generated from live bank transactions." },
  ]}),
  component: Reports,
});

function Reports() {
  const { data: accounts = [], isLoading } = useAccounts();
  const { data: txns = [] } = useTransactions();
  const { isLive, error } = useDataSource();

  const heading = (
    <SectionHeading
      eyebrow="Reports"
      title="Financial reports"
      description="Every report is built from live Accounts, Balances and Transactions API data at the moment you download it."
    />
  );

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {heading}
        <div className="p-12 text-center text-muted-foreground">
          <Loader2 className="size-6 mx-auto mb-2 animate-spin" />
          <p className="text-sm">Pulling your accounts and transactions…</p>
        </div>
      </div>
    );
  }

  if (!isLive) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {heading}
        <div className="p-12 text-center border border-dashed border-destructive/30 rounded-xl">
          <AlertTriangle className="size-8 mx-auto mb-3 text-destructive" />
          <p className="font-semibold">Bank not connected</p>
          <p className="text-sm text-muted-foreground mt-1">
            Reports are generated from real transactions only. {error ?? "Sign in with your bank ID to load data."}
          </p>
        </div>
      </div>
    );
  }

  const dates = txns.map((t) => new Date(t.date)).filter((d) => !Number.isNaN(d.getTime()));
  const dateRange = dates.length > 0
    ? { min: new Date(Math.min(...dates.map((d) => d.getTime()))), max: new Date(Math.max(...dates.map((d) => d.getTime()))) }
    : null;

  const month = dateRange ? dateRange.max.toLocaleString("default", { month: "long" }) : "Current";
  const year = dateRange?.max.getFullYear() ?? new Date().getFullYear();
  const qtr = dateRange ? Math.ceil((dateRange.max.getMonth() + 1) / 3) : 1;

  const inQuarter = txns.filter((t) => Math.ceil((new Date(t.date).getMonth() + 1) / 3) === qtr);
  const last90 = txns.filter((t) => Date.now() - new Date(t.date).getTime() < 7_776_000_000);
  const monthTxns = dateRange ? txns.filter((t) => new Date(t.date).getMonth() === dateRange.max.getMonth()) : txns;

  // Row counts and file sizes below are the real ones, computed from the data.
  const reports = [
    { title: `${month} ${year} · Monthly Statement`, period: dateRange ? `${dateRange.min.toLocaleDateString()} – ${dateRange.max.toLocaleDateString()}` : month, rows: txRows(monthTxns) },
    { title: `Q${qtr} ${year} · Quarterly Overview`, period: `Q${qtr} ${year}`, rows: monthlyRows(inQuarter) },
    { title: `${year} · Category Breakdown`, period: `Full year ${year}`, rows: categoryRows(txns) },
    { title: `All Transactions (${year})`, period: dateRange ? `${dateRange.min.toLocaleDateString()} – ${dateRange.max.toLocaleDateString()}` : `${year}`, rows: txRows(txns) },
    { title: "Subscriptions Audit", period: "Last 90 days", rows: subscriptionRows(last90) },
    { title: `${accounts.length} Account${accounts.length === 1 ? "" : "s"} Overview`, period: "Current snapshot", rows: accountRows(accounts) },
  ].map((r) => ({ ...r, size: csvSize(r.rows), type: "CSV" }));

  const available = reports.filter((r) => r.rows.length > 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {heading}

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="px-2 py-1 rounded-lg bg-muted font-semibold">{accounts.length} accounts</span>
        <span className="px-2 py-1 rounded-lg bg-muted font-semibold">{txns.length} transactions</span>
        <span className="px-2 py-1 rounded-lg bg-muted font-semibold">{available.length} of {reports.length} reports ready</span>
        {available.length > 1 && (
          <button
            onClick={() => {
              downloadCsv(`finos-all-transactions-${new Date().toISOString().slice(0, 10)}`, txRows(txns));
              toast.success(`Downloaded all ${txns.length} transactions`);
            }}
            className="ml-auto h-8 px-3 rounded-lg bg-primary text-primary-foreground font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="size-3.5" /> Export everything
          </button>
        )}
      </div>

      {txns.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-border rounded-xl">
          <FileText className="size-10 mx-auto mb-3 text-muted-foreground/50" />
          <p className="font-semibold">No transactions yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            {accounts.length} account{accounts.length === 1 ? "" : "s"} connected, but the bank returned no transactions.
            Post one from Settings › Bank Connection to see reports fill in.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {reports.map((r) => {
            const empty = r.rows.length === 0;
            return (
              <div key={r.title} className={"p-5 bg-card border border-border rounded-xl shadow-card " + (empty ? "opacity-60" : "hover-lift")}>
                <div className="flex items-start gap-4">
                  <div className="size-12 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0"><FileText className="size-5" /></div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{r.title}</p>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1"><Calendar className="size-3" /> {r.period}</span>
                      <span>·</span>
                      <span>{empty ? "no data yet" : `${r.rows.length} row${r.rows.length === 1 ? "" : "s"} · ${r.size}`}</span>
                      <span className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-bold">{r.type}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (empty) return toast.error(`${r.title} has no data yet`);
                      downloadCsv(slug(r.title), r.rows);
                      toast.success(`Downloaded ${r.title} (${r.rows.length} rows)`);
                    }}
                    disabled={empty}
                    className="size-9 rounded-lg hover:bg-muted grid place-items-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                    aria-label={`Download ${r.title}`}
                  >
                    <Download className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
