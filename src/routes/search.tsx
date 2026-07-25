import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useTransactions } from "@/lib/data-service";
import { currency, categoryColor } from "@/lib/finos-data";
import { SectionHeading, RiskBadge } from "@/components/finos-ui";
import { Search as SearchIcon } from "lucide-react";

export const Route = createFileRoute("/search")({
  head: () => ({ meta: [
    { title: "Search · SOICA finOS" },
    { name: "description", content: "Natural search across every transaction." },
    { property: "og:title", content: "Search · SOICA finOS" },
    { property: "og:description", content: "Find any transaction, merchant, or category instantly." },
  ]}),
  component: SearchPage,
});

function SearchPage() {
  const { data: allTxs = [] } = useTransactions();
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return allTxs.filter((t: any) =>
      t.merchant.toLowerCase().includes(s) ||
      t.category.includes(s) ||
      String(Math.abs(t.amount)).includes(s)
    ).sort((a: any, b: any) => +new Date(b.date) - +new Date(a.date));
  }, [allTxs, q]);



  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <SectionHeading eyebrow="Transactions" title="Search transactions" description={`Search ${allTxs.length} transactions by merchant, category, or amount.`} />

      <div className="relative">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search merchants, categories, amounts…"
          className="w-full h-12 pl-11 pr-4 rounded-xl bg-card border border-border text-sm focus:border-primary focus:outline-none" />
      </div>


      {results.length > 0 && <p className="text-xs text-muted-foreground">{results.length} result{results.length === 1 ? "" : "s"}</p>}

      <div className="space-y-1">
        {results.map((t: any) => (
          <div key={t.id} className="p-4 bg-card border border-border rounded-xl flex items-center gap-4 hover:bg-muted/30 transition-colors">
            <div className="size-10 rounded-lg grid place-items-center text-lg" style={{ background: `${categoryColor(t.category as any)}20` }}>{t.merchant[0]}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-sm">{t.merchant}</p>
                {t.risk != null && <RiskBadge risk={t.risk} />}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 capitalize">{t.category} · {new Date(t.date).toLocaleDateString()}</p>
            </div>
            <div className="text-right shrink-0">
              <p className={"font-bold tabular-nums " + (t.amount >= 0 ? "text-success" : "")}>{currency(Math.abs(t.amount))}</p>
            </div>
          </div>
        ))}
        {q && results.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No results for "{q}".</p>}
      </div>
    </div>
  );
}
