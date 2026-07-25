import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { TRANSACTIONS, ACCOUNTS, currency, categoryColor, type Category } from "@/lib/finos-data";
import { SectionHeading, RiskBadge } from "@/components/finos-ui";
import { Filter, Download } from "lucide-react";

export const Route = createFileRoute("/transactions")({
  head: () => ({ meta: [
    { title: "Transactions · SOICA finOS" },
    { name: "description", content: "Full transaction history across every linked account." },
    { property: "og:title", content: "Transactions · SOICA finOS" },
    { property: "og:description", content: "Search, filter, categorize — every move on your money." },
  ]}),
  component: TxPage,
});

function TxPage() {
  const [cat, setCat] = useState<Category | "all">("all");
  const [type, setType] = useState<"all" | "in" | "out">("all");
  const cats = Array.from(new Set(TRANSACTIONS.map(t => t.category)));

  const rows = useMemo(() => {
    return TRANSACTIONS
      .filter(t => cat === "all" || t.category === cat)
      .filter(t => type === "all" || (type === "in" ? t.amount > 0 : t.amount < 0))
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [cat, type]);

  const totalIn = rows.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalOut = Math.abs(rows.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SectionHeading eyebrow="Transactions" title="History" description="Every transaction, categorized automatically."
        right={<button className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-border text-sm font-semibold hover:bg-muted"><Download className="size-4" /> Export CSV</button>} />

      <div className="flex flex-wrap items-center gap-3 mb-4 p-4 bg-card border border-border rounded-xl">
        <Filter className="size-4 text-muted-foreground" />
        <select value={cat} onChange={e => setCat(e.target.value as any)} className="h-9 px-3 rounded-lg bg-muted border border-border text-sm">
          <option value="all">All categories</option>
          {cats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {(["all", "in", "out"] as const).map(t => (
            <button key={t} onClick={() => setType(t)} className={"px-4 h-9 text-sm font-medium " + (type === t ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70")}>
              {t === "all" ? "All" : t === "in" ? "Income" : "Expenses"}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-4 text-xs">
          <div><span className="text-muted-foreground">In: </span><span className="font-bold text-success">{currency(totalIn)}</span></div>
          <div><span className="text-muted-foreground">Out: </span><span className="font-bold text-destructive">{currency(totalOut)}</span></div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-[11px] uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="text-left px-6 py-3">Merchant</th>
                <th className="text-left px-4 py-3 hidden sm:table-cell">Category</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Account</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Risk</th>
                <th className="text-right px-4 py-3">Date</th>
                <th className="text-right px-6 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(t => {
                const acct = ACCOUNTS.find(a => a.id === t.accountId);
                return (
                  <tr key={t.id} className="hover:bg-muted/40">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-lg grid place-items-center text-[10px] font-bold shrink-0" style={{ background: `${categoryColor(t.category)}20`, color: categoryColor(t.category) }}>
                          {t.merchant.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium">{t.merchant}</div>
                          <div className="text-xs text-muted-foreground sm:hidden capitalize">{t.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-md capitalize" style={{ background: `${categoryColor(t.category)}15`, color: categoryColor(t.category) }}>{t.category}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-xs text-muted-foreground">{acct?.bank}</td>
                    <td className="px-4 py-3 hidden lg:table-cell"><RiskBadge risk={t.risk} /></td>
                    <td className="px-4 py-3 text-right text-xs text-muted-foreground">{new Date(t.date).toLocaleDateString()}</td>
                    <td className={"px-6 py-3 text-right font-semibold tabular-nums " + (t.amount > 0 ? "text-success" : "")}>{currency(t.amount, { sign: true })}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
