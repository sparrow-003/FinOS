import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { TRANSACTIONS, currency, categoryColor } from "@/lib/finos-data";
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
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return TRANSACTIONS.filter(t =>
      t.merchant.toLowerCase().includes(s) ||
      t.category.includes(s) ||
      String(Math.abs(t.amount)).includes(s)
    ).sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [q]);

  const suggestions = ["Amazon", "Netflix", "dining", "salary", "500", "subscription"];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SectionHeading eyebrow="Transactions · Search" title="Search transactions" description="Find any transaction in seconds — by merchant, category, or amount." />

      <div className="relative">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground pointer-events-none" />
        <input
          autoFocus
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Try 'Netflix' or 'dining' or '2400'…"
          className="w-full h-14 pl-12 pr-4 rounded-xl bg-card border border-border focus:border-primary focus:shadow-glow focus:outline-none text-base"
        />
      </div>

      {!q && (
        <div className="mt-4 flex flex-wrap gap-2">
          {suggestions.map(s => (
            <button key={s} onClick={() => setQ(s)} className="px-3 py-1.5 rounded-full bg-muted text-xs font-medium hover:bg-muted/70">
              {s}
            </button>
          ))}
        </div>
      )}

      {q && (
        <p className="mt-4 text-sm text-muted-foreground">{results.length} result{results.length === 1 ? "" : "s"} for "{q}"</p>
      )}

      <div className="mt-4 space-y-2">
        {results.map(t => (
          <div key={t.id} className="p-4 bg-card border border-border rounded-xl flex items-center gap-4 hover:border-primary/40 transition-colors">
            <div className="size-10 rounded-lg grid place-items-center text-xs font-bold shrink-0" style={{ background: `${categoryColor(t.category)}20`, color: categoryColor(t.category) }}>
              {t.merchant.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium">{t.merchant}</div>
              <div className="text-xs text-muted-foreground capitalize">{t.category} · {new Date(t.date).toLocaleDateString()}</div>
            </div>
            <RiskBadge risk={t.risk} />
            <div className={"font-bold tabular-nums " + (t.amount > 0 ? "text-success" : "")}>{currency(t.amount, { sign: true })}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
