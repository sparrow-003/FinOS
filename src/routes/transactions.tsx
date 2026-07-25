import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useTransactions, useMakeTransaction } from "@/lib/data-service";
import { currency, categoryColor, type Category } from "@/lib/finos-data";
import { SectionHeading, RiskBadge } from "@/components/finos-ui";
import { Filter, Download, Plus, Send, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { downloadCsv, txRows } from "@/lib/export";
import { useConfirm } from "@/hooks/use-confirm";

export const Route = createFileRoute("/transactions")({
  head: () => ({ meta: [
    { title: "Transactions · SOICA finOS" },
    { name: "description", content: "Full transaction history across every linked account." },
    { property: "og:title", content: "Transactions · SOICA finOS" },
    { property: "og:description", content: "Search, filter, send money — every move on your money." },
  ]}),
  component: TxPage,
});

const TX_CATEGORIES = ["payment", "transfer", "goods", "services", "bills", "rent", "groceries", "dining", "entertainment", "transport", "health", "education", "other"];

function TxPage() {
  const { data: txs = [] } = useTransactions();
  const makeTx = useMakeTransaction();
  const [cat, setCat] = useState<Category | "all">("all");
  const [type, setType] = useState<"all" | "in" | "out">("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ merchant: "", amount: "", category: "payment", reference: "" });
  const cats = Array.from(new Set(txs.map(t => t.category)));
  const { confirm, ConfirmDialog } = useConfirm();

  const valid = form.merchant.trim() && form.amount.trim() && parseFloat(form.amount) > 0;

  const rows = useMemo(() => {
    return txs
      .filter(t => cat === "all" || t.category === cat)
      .filter(t => type === "all" || (type === "in" ? t.amount > 0 : t.amount < 0))
      .sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date));
  }, [txs, cat, type]);

  const totalIn = rows.filter((t: any) => t.amount > 0).reduce((s: number, t: any) => s + t.amount, 0);
  const totalOut = Math.abs(rows.filter((t: any) => t.amount < 0).reduce((s: number, t: any) => s + t.amount, 0));

  const submitTx = () => {
    if (!valid) return;
    makeTx.mutate(
      { merchant: form.merchant.trim(), amount: parseFloat(form.amount), category: form.category, reference: form.reference.trim() || undefined },
      {
        onSuccess: () => {
          toast.success(`$${form.amount} sent to ${form.merchant}`);
          setForm({ merchant: "", amount: "", category: "payment", reference: "" });
          setShowForm(false);
        },
        onError: (e) => toast.error(`Transaction failed: ${(e as Error).message}`),
      },
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <SectionHeading eyebrow="Activity" title="Transaction History" description={`${rows.length} of ${txs.length} transactions · $${(totalIn / 1000).toFixed(1)}k in / $${(totalOut / 1000).toFixed(1)}k out`}
        right={
          <div className="hidden sm:flex items-center gap-2">
            <button onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90">
              <Plus className="size-3.5" /> Make Transaction
            </button>
            <button
              onClick={() => {
                if (rows.length === 0) return toast.error("Nothing to export with these filters");
                const n = downloadCsv(`transactions-${new Date().toISOString().slice(0, 10)}`, txRows(rows));
                toast.success(`Exported ${n} transaction${n === 1 ? "" : "s"} to CSV`);
              }}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-muted text-xs font-semibold hover:bg-muted/70"
            >
              <Download className="size-3.5" /> Export
            </button>
          </div>
        } />

      <div className="sm:hidden">
        <button onClick={() => setShowForm(true)}
          className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
          <Plus className="size-4" /> Make Transaction
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl">
          <Filter className="size-4 text-muted-foreground" />
          <select value={cat} onChange={e => setCat(e.target.value as any)} className="text-xs bg-transparent focus:outline-none">
            <option value="all">All categories</option>
            {cats.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <span className="text-muted-foreground">|</span>
          <select value={type} onChange={e => setType(e.target.value as any)} className="text-xs bg-transparent focus:outline-none">
            <option value="all">All</option>
            <option value="in">Income</option>
            <option value="out">Expenses</option>
          </select>
          {(cat !== "all" || type !== "all") && (
            <button onClick={async () => { const ok = await confirm("Clear filters?", "Reset category and type filters?"); if (!ok) return; setCat("all"); setType("all"); }} className="text-xs text-muted-foreground hover:text-foreground ml-2">Clear</button>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground p-3">
          <span className="text-success font-semibold">+{currency(totalIn)}</span>
          <span className="text-destructive font-semibold">−{currency(totalOut)}</span>
          <span className={totalIn - totalOut >= 0 ? "text-success font-bold" : "text-destructive font-bold"}>{currency(totalIn - totalOut)}</span>
        </div>
      </div>

      <div className="space-y-1">
        {rows.map((t: any) => {
          const isManual = typeof t.id === "string" && t.id.startsWith("manual-");
          return (
            <div key={t.id} className={"p-4 bg-card border border-border rounded-xl flex items-center gap-4 hover:bg-muted/30 transition-colors" + (isManual ? " ring-1 ring-primary/20" : "")}>
              <div className={"size-10 rounded-lg grid place-items-center text-lg shrink-0 " + (isManual ? "gradient-primary text-primary-foreground" : "")} style={isManual ? {} : { background: `${categoryColor(t.category as Category)}20` }}>
                {isManual ? <Send className="size-4" /> : t.merchant[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm">{t.merchant}</p>
                  <RiskBadge risk={t.risk ?? 0} />
                  {isManual && <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-semibold">Sent</span>}
                  {t.isSubscription && <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/10 text-accent-foreground">Auto</span>}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                  <span className="capitalize">{t.category}</span>
                  <span>·</span>
                  <span>{new Date(t.date).toLocaleDateString()}</span>
                  <span>·</span>
                  <span className={t.amount >= 0 ? "text-success" : ""}>{t.amount >= 0 ? "In" : "Out"}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className={"font-bold tabular-nums " + (t.amount >= 0 ? "text-success" : "")}>{currency(Math.abs(t.amount))}</p>
              </div>
            </div>
          );
        })}
        {rows.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No transactions match your filters.</p>}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold font-display">Send money</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Creates a debit transaction visible everywhere</p>
              </div>
              <button onClick={() => setShowForm(false)} className="size-8 rounded-lg hover:bg-muted grid place-items-center"><X className="size-4" /></button>
            </div>
            <div className="space-y-4">
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Recipient / Merchant</span>
                <input autoFocus value={form.merchant} onChange={e => setForm({ ...form, merchant: e.target.value })}
                  placeholder="e.g. Amazon, Landlord, Starbucks"
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Amount (USD)</span>
                <input type="number" step="0.01" min="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
                  placeholder="0.00"
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Category</span>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary appearance-none">
                  {TX_CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-foreground">Reference <span className="text-muted-foreground font-normal">(optional)</span></span>
                <input value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })}
                  placeholder="What's this for?"
                  onKeyDown={e => e.key === "Enter" && submitTx()}
                  className="mt-1 w-full h-10 px-3 rounded-lg bg-muted border border-border text-sm outline-none focus:border-primary" />
              </label>
              <button onClick={submitTx} disabled={!valid || makeTx.isPending}
                className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2">
                {makeTx.isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                {makeTx.isPending ? "Sending..." : `Send $${form.amount || "0.00"}`}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog />
    </div>
  );
}
