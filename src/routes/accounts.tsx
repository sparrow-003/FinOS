import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback, useEffect } from "react";
import {
  Building2,
  Plus,
  CreditCard,
  Wallet,
  Landmark,
  TrendingUp,
  ChevronRight,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { TRANSACTIONS, currency } from "@/lib/finos-data";
import { useAccounts, useLinkAccount } from "@/lib/data-service";
import { SectionHeading } from "@/components/finos-ui";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export const Route = createFileRoute("/accounts")({
  head: () => ({
    meta: [
      { title: "Accounts · SOICA finOS" },
      {
        name: "description",
        content: "All your accounts — checking, savings, credit, loans, investments.",
      },
      { property: "og:title", content: "Accounts · SOICA finOS" },
      { property: "og:description", content: "Multi-bank view of your entire financial life." },
    ],
  }),
  component: AccountsPage,
});

const TYPE_ICON = {
  checking: Wallet,
  savings: Wallet,
  credit: CreditCard,
  loan: Landmark,
  investment: TrendingUp,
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

  // When accounts load, ensure an account is selected
  useEffect(() => {
    if (accounts.length > 0 && !accounts.find((a) => a.id === active)) {
      setActive(accounts[0].id);
    }
  }, [accounts, active]);

  const account = accounts.find((a) => a.id === active) ?? accounts[0] ?? null;

  const rows = TRANSACTIONS.filter((t) => t.accountId === active).sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );
  const inflow = rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const outflow = Math.abs(rows.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0));

  const linkAccount = useCallback(
    async (bankId: string) => {
      setLinking(bankId);
      setSuccess(null);
      try {
        const nicknames = [
          "Everyday",
          "Savings",
          "Bills",
          "Holiday Fund",
          "Rainy Day",
          "Emergency",
        ];
        const nickname = nicknames[Math.floor(Math.random() * nicknames.length)];
        const newAccount = await linkAccountMut.mutateAsync(nickname);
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
    [linkAccountMut],
  );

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
              <SheetDescription>
                Securely connect your bank or choose a specific institution.
              </SheetDescription>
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
                    {isLinking ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Icon className="size-4" />
                    )}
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

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        <div className="space-y-2">
          {(["checking", "savings", "credit", "loan", "investment"] as const).map((type) => {
            const list = accounts.filter((a) => a.type === type);
            if (!list.length) return null;
            return (
              <div key={type}>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-1 py-2">
                  {type}
                </p>
                {list.map((a) => {
                  const Icon = TYPE_ICON[a.type];
                  const isActive = a.id === active;
                  return (
                    <button
                      key={a.id}
                      onClick={() => setActive(a.id)}
                      className={
                        "w-full p-3 rounded-xl border text-left transition-all mb-2 " +
                        (isActive
                          ? "border-primary bg-primary/5 shadow-glow"
                          : "border-border bg-card hover:border-primary/40")
                      }
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="size-9 rounded-lg grid place-items-center shrink-0"
                          style={{ background: `${a.color}20`, color: a.color }}
                        >
                          <Icon className="size-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold truncate">{a.bank}</div>
                          <div className="text-[11px] text-muted-foreground truncate">
                            {a.name} · •••• {a.last4}
                          </div>
                        </div>
                        <div
                          className={
                            "text-sm font-bold tabular-nums " +
                            (a.balance < 0 ? "text-destructive" : "")
                          }
                        >
                          {currency(a.balance, { compact: true })}
                        </div>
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
              <div
                className="p-6 rounded-2xl border border-border shadow-card"
                style={{ background: `linear-gradient(135deg, ${account.color}20, transparent)` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest">
                      <Building2 className="size-3.5" /> {account.bank} · {account.type}
                    </div>
                    <div className="mt-1 text-2xl font-bold font-display">{account.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Account •••• {account.last4}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                      Balance
                    </div>
                    <div
                      className={
                        "text-4xl font-bold font-display tabular-nums " +
                        (account.balance < 0 ? "text-destructive" : "")
                      }
                    >
                      {currency(account.balance)}
                    </div>
                    {account.limit && (
                      <div className="text-xs text-muted-foreground mt-1">
                        of {currency(account.limit, { compact: true })} limit
                      </div>
                    )}
                    {account.apr && (
                      <div className="text-xs text-muted-foreground mt-1">{account.apr}% APR</div>
                    )}
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-background/60">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                      Inflow (30d)
                    </div>
                    <div className="text-lg font-bold text-success">{currency(inflow)}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-background/60">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                      Outflow (30d)
                    </div>
                    <div className="text-lg font-bold text-destructive">{currency(outflow)}</div>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-bold font-display">Transactions ({rows.length})</h3>
                </div>
                <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
                  {rows.map((t) => (
                    <div
                      key={t.id}
                      className="px-6 py-3 flex items-center justify-between text-sm hover:bg-muted/40"
                    >
                      <div>
                        <div className="font-medium">{t.merchant}</div>
                        <div className="text-xs text-muted-foreground capitalize">
                          {t.category} · {new Date(t.date).toLocaleDateString()}
                        </div>
                      </div>
                      <div
                        className={
                          "font-semibold tabular-nums " + (t.amount > 0 ? "text-success" : "")
                        }
                      >
                        {currency(t.amount)}
                      </div>
                    </div>
                  ))}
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
