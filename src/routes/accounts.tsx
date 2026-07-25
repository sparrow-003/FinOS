import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, Plus } from "lucide-react";
import { ACCOUNTS, TRANSACTIONS, currency } from "@/lib/finos-data";
import { RiskBadge, SectionHeading, StatCard } from "@/components/finos-ui";

export const Route = createFileRoute("/accounts")({
  component: AccountsPage,
  head: () => ({
    meta: [
      { title: "Accounts · SOICA finOS" },
      { name: "description", content: "Every account, every transaction, synced live via Banking API." },
      { property: "og:title", content: "Accounts · SOICA finOS" },
      { property: "og:description", content: "Multi-bank treasury at a glance." },
    ],
  }),
});

function AccountsPage() {
  const [active, setActive] = useState<string>(ACCOUNTS[0].id);
  const account = ACCOUNTS.find((a) => a.id === active)!;
  const rows = TRANSACTIONS.filter((t) => t.accountId === active).sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );

  const inflow = rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const outflow = Math.abs(rows.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0));

  return (
    <div className="max-w-7xl mx-auto px-8 py-10">
      <SectionHeading
        eyebrow="Accounts"
        title="Every rupee, every account, one view."
        description="Multi-bank treasury synced live via the Banking API. No credentials ever hit the frontend."
        right={
          <button className="px-4 py-2 rounded-lg bg-card border border-border text-sm font-semibold inline-flex items-center gap-2 hover:border-primary transition-colors">
            <Plus className="size-4" /> Link account
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {ACCOUNTS.map((a) => (
          <button
            key={a.id}
            onClick={() => setActive(a.id)}
            className={
              "text-left p-5 rounded-xl border transition-all duration-200 " +
              (active === a.id
                ? "bg-primary/5 border-primary shadow-glow"
                : "bg-card border-border hover:border-primary/40 hover:-translate-y-0.5")
            }
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="size-10 rounded-lg grid place-items-center text-primary-foreground text-xs font-bold" style={{ background: a.color }}>
                {a.bank.slice(0, 2)}
              </div>
              <div>
                <p className="text-sm font-semibold">{a.name}</p>
                <p className="text-[11px] text-muted-foreground">{a.bank} · ••{a.last4}</p>
              </div>
            </div>
            <p className="text-2xl font-bold font-display tabular-nums">{currency(a.balance)}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Inflow · cycle" value={currency(inflow, { compact: true })} tone="success" />
        <StatCard label="Outflow · cycle" value={currency(outflow, { compact: true })} tone="accent" />
        <StatCard label="Net · cycle" value={currency(inflow - outflow, { compact: true, sign: true })} tone="primary" />
      </div>

      <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
        <div className="p-6 pb-4 flex items-center gap-3">
          <Building2 className="size-4 text-primary" />
          <h3 className="font-semibold font-display">{account.name} · Transactions</h3>
          <span className="ml-auto text-xs text-muted-foreground">{rows.length} entries</span>
        </div>
        <div className="divide-y divide-border max-h-[520px] overflow-y-auto">
          {rows.map((t) => (
            <div key={t.id} className="px-6 py-3 flex items-center gap-4 hover:bg-muted/40 transition-colors">
              <div className="size-9 rounded-lg bg-muted grid place-items-center text-[10px] font-bold text-muted-foreground shrink-0">
                {t.merchant.slice(0, 3).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{t.merchant}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(t.date).toLocaleString()} · <span className="capitalize">{t.category}</span>
                </p>
              </div>
              <RiskBadge risk={t.risk} />
              <p className={"text-sm font-semibold tabular-nums font-mono w-32 text-right " + (t.amount >= 0 ? "text-success" : "")}>
                {currency(t.amount, { sign: true })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
