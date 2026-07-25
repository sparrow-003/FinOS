import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, Plus, CreditCard, Wallet, Landmark, TrendingUp } from "lucide-react";
import { ACCOUNTS, TRANSACTIONS, currency } from "@/lib/finos-data";
import { SectionHeading } from "@/components/finos-ui";

export const Route = createFileRoute("/accounts")({
  head: () => ({ meta: [
    { title: "Accounts · SOICA finOS" },
    { name: "description", content: "All your accounts — checking, savings, credit, loans, investments." },
    { property: "og:title", content: "Accounts · SOICA finOS" },
    { property: "og:description", content: "Multi-bank view of your entire financial life." },
  ]}),
  component: AccountsPage,
});

const TYPE_ICON = { checking: Wallet, savings: Wallet, credit: CreditCard, loan: Landmark, investment: TrendingUp } as const;

function AccountsPage() {
  const [active, setActive] = useState<string>(ACCOUNTS[0].id);
  const account = ACCOUNTS.find(a => a.id === active)!;
  const rows = TRANSACTIONS.filter(t => t.accountId === active).sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const inflow = rows.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const outflow = Math.abs(rows.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SectionHeading eyebrow="Accounts" title="All accounts" description="Every bank, card, loan, and investment — unified."
        right={<button className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"><Plus className="size-4" /> Link account</button>} />

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        <div className="space-y-2">
          {(["checking", "savings", "credit", "loan", "investment"] as const).map(type => {
            const list = ACCOUNTS.filter(a => a.type === type);
            if (!list.length) return null;
            return (
              <div key={type}>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-1 py-2">{type}</p>
                {list.map(a => {
                  const Icon = TYPE_ICON[a.type];
                  const isActive = a.id === active;
                  return (
                    <button key={a.id} onClick={() => setActive(a.id)} className={"w-full p-3 rounded-xl border text-left transition-all mb-2 " + (isActive ? "border-primary bg-primary/5 shadow-glow" : "border-border bg-card hover:border-primary/40")}>
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-lg grid place-items-center shrink-0" style={{ background: `${a.color}20`, color: a.color }}>
                          <Icon className="size-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold truncate">{a.bank}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{a.name} · •••• {a.last4}</div>
                        </div>
                        <div className={"text-sm font-bold tabular-nums " + (a.balance < 0 ? "text-destructive" : "")}>{currency(a.balance, { compact: true })}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div className="space-y-6">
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
                <div className={"text-4xl font-bold font-display tabular-nums " + (account.balance < 0 ? "text-destructive" : "")}>{currency(account.balance)}</div>
                {account.limit && <div className="text-xs text-muted-foreground mt-1">of {currency(account.limit, { compact: true })} limit</div>}
                {account.apr && <div className="text-xs text-muted-foreground mt-1">{account.apr}% APR</div>}
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-background/60">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Inflow (30d)</div>
                <div className="text-lg font-bold text-success">{currency(inflow)}</div>
              </div>
              <div className="p-3 rounded-lg bg-background/60">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Outflow (30d)</div>
                <div className="text-lg font-bold text-destructive">{currency(outflow)}</div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <h3 className="font-bold font-display">Transactions ({rows.length})</h3>
            </div>
            <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
              {rows.map(t => (
                <div key={t.id} className="px-6 py-3 flex items-center justify-between text-sm hover:bg-muted/40">
                  <div>
                    <div className="font-medium">{t.merchant}</div>
                    <div className="text-xs text-muted-foreground capitalize">{t.category} · {new Date(t.date).toLocaleDateString()}</div>
                  </div>
                  <div className={"font-semibold tabular-nums " + (t.amount > 0 ? "text-success" : "")}>{currency(t.amount)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
