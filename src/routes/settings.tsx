import { createFileRoute } from "@tanstack/react-router";
import { SectionHeading } from "@/components/finos-ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccounts, SNAPSHOT_QK } from "@/lib/data-service";
import { toast } from "sonner";
import { Bell, Shield, Palette, DollarSign, Database, RefreshCw, CheckCircle2, XCircle, Loader2, RotateCcw, Plus, ArrowLeftRight, History } from "lucide-react";
import { usePrefs, setPref, resetPrefs, CURRENCIES, LANGUAGES, type Prefs } from "@/lib/prefs";
import { useConfirm } from "@/hooks/use-confirm";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings · SOICA finOS" },
    { name: "description", content: "Preferences, security, notifications, integrations." },
  ]}),
  component: Settings,
});

/** Bound to the prefs store, so a choice survives navigation and reload. */
function Toggle({ pref, disabled }: { pref: keyof Prefs; disabled?: boolean }) {
  const prefs = usePrefs();
  const on = Boolean(prefs[pref]);
  return (
    <button
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => setPref(pref, !on as never)}
      className={"relative w-11 h-6 rounded-full transition-colors disabled:opacity-40 " + (on ? "bg-primary" : "bg-muted")}
    >
      <span className={"absolute top-0.5 size-5 rounded-full bg-white transition-transform " + (on ? "translate-x-5" : "translate-x-0.5")} />
    </button>
  );
}

function Choice<K extends keyof Prefs>({ pref, options }: { pref: K; options: { value: string; label: string }[] }) {
  const prefs = usePrefs();
  return (
    <select
      value={String(prefs[pref])}
      onChange={(e) => setPref(pref, e.target.value as Prefs[K])}
      className="h-9 px-3 rounded-lg bg-muted border border-border text-sm"
    >
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function Group({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <div className="p-6 bg-card border border-border rounded-xl shadow-card">
      <div className="flex items-center gap-3 mb-4">
        <div className="size-9 rounded-lg bg-primary/10 text-primary grid place-items-center"><Icon className="size-4" /></div>
        <h3 className="font-bold font-display">{title}</h3>
      </div>
      <div className="divide-y divide-border">{children}</div>
    </div>
  );
}

function Row({ label, desc, control }: { label: string; desc: string; control: React.ReactNode }) {
  return (
    <div className="py-3 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}



function Settings() {
  const prefs = usePrefs();
  const { confirm, ConfirmDialog } = useConfirm();

  const { data: connStatus, isLoading: connLoading, refetch: refetchConn } = useQuery({
    queryKey: ["bank-connection"],
    queryFn: async () => {
      const { testBankConnection } = await import("@/lib/bank.functions");
      return testBankConnection();
    },
    staleTime: 10000,
  });

  const qc = useQueryClient();
  const { data: accounts = [] } = useAccounts();

  // POST /accounts — the Accounts API's create half.
  const createAccountMut = useMutation({
    mutationFn: async () => {
      const { linkBankAccount } = await import("@/lib/bank.functions");
      return linkBankAccount({ data: { nickname: "finOS Test Account" } });
    },
    onSuccess: (acct) => {
      toast.success(`Account created at the bank: ${acct.name} ••••${acct.last4}`);
      qc.invalidateQueries({ queryKey: SNAPSHOT_QK });
      refetchConn();
    },
    onError: (e) => toast.error(`Create failed: ${(e as Error).message}`),
  });

  // POST /accounts/{id}/transactions — the Transactions API's create half.
  const createTxMut = useMutation({
    mutationFn: async () => {
      const target = accounts[0];
      if (!target) throw new Error("No account to post a transaction to");
      const { createBankTx } = await import("@/lib/bank.functions");
      return createBankTx({ data: { accountId: target.id, amount: 25.5, info: "finOS test payment" } });
    },
    onSuccess: (tx) => {
      toast.success(`Transaction posted: ${tx.transactionInformation || tx.transactionId}`);
      qc.invalidateQueries({ queryKey: SNAPSHOT_QK });
    },
    onError: (e) => toast.error(`Transaction failed: ${(e as Error).message}`),
  });

  // POSTs ~6 months of history through the Transactions API so the analytics pages
  // have something to analyse. The records live at the bank, not locally.
  const seedMut = useMutation({
    mutationFn: async () => {
      const { seedBankHistory } = await import("@/lib/live.functions");
      return seedBankHistory({ data: { months: 6 } });
    },
    onSuccess: (res) => {
      if (!res.ok) return toast.error(`Seeding failed: ${res.error ?? "no transactions posted"}`);
      toast.success(`Posted ${res.posted} transactions to the bank`, {
        description: res.failed ? `${res.failed} were rejected` : "Syncing now…",
      });
      qc.invalidateQueries({ queryKey: SNAPSHOT_QK });
    },
    onError: (e) => toast.error(`Seeding failed: ${(e as Error).message}`),
  });

  const syncMut = useMutation({
    mutationFn: async () => {
      await qc.invalidateQueries({ queryKey: SNAPSHOT_QK });
      await qc.refetchQueries({ queryKey: SNAPSHOT_QK });
      return { success: true };
    },
    onSuccess: () => {
      toast.success("Re-pulled accounts, balances and transactions");
      refetchConn();
    },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <SectionHeading eyebrow="Preferences" title="Settings" description="Fine-tune your finOS experience. Every change saves instantly." />
        <button
          onClick={async () => {
            if (await confirm("Reset all settings?", "Every preference returns to its default. Bank connections are not affected.")) {
              resetPrefs();
              toast.success("Settings reset to defaults");
            }
          }}
          className="h-9 px-3 rounded-lg border border-border text-xs font-semibold hover:bg-muted inline-flex items-center gap-1.5 shrink-0"
        >
          <RotateCcw className="size-3.5" /> Reset
        </button>
      </div>

      <Group icon={Database} title="Bank Connection">
        {connLoading ? (
          <div className="py-3 text-sm text-muted-foreground"><Loader2 className="size-4 inline animate-spin mr-2" />Checking connection...</div>
        ) : connStatus ? (
          <div className="space-y-3">
            {connStatus.results.map((r, i) => (
              <Row key={i} label={r.step} desc={r.detail ?? ""} control={
                r.status === "ok" ? <CheckCircle2 className="size-4 text-success" /> : <XCircle className="size-4 text-destructive" />
              } />
            ))}
            <Row
              label="Connected accounts"
              desc={`${accounts.length} account${accounts.length === 1 ? "" : "s"} pulled from the Accounts API`}
              control={<span className="text-xs font-semibold tabular-nums">{accounts.length}</span>}
            />
            <div className="pt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => syncMut.mutate()}
                disabled={syncMut.isPending}
                title="Re-pull accounts, balances and transactions"
                className="h-9 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {syncMut.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
                Sync now
              </button>
              <button
                onClick={() => createAccountMut.mutate()}
                disabled={createAccountMut.isPending}
                title="POST /accounts — creates a real account at the bank"
                className="h-9 rounded-lg bg-muted text-xs font-semibold hover:bg-muted/70 inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {createAccountMut.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
                Create account
              </button>
              <button
                onClick={() => createTxMut.mutate()}
                disabled={createTxMut.isPending || accounts.length === 0}
                title="POST /accounts/{id}/transactions — posts a real transaction"
                className="h-9 rounded-lg bg-muted text-xs font-semibold hover:bg-muted/70 inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {createTxMut.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <ArrowLeftRight className="size-3.5" />}
                Add transaction
              </button>
            </div>
            <button
              onClick={async () => {
                const ok = await confirm(
                  "Fill 6 months of history?",
                  "Posts ~200 transactions to your bank account through the Transactions API — salary, rent, groceries, subscriptions and a few anomalies. This cannot be undone: the API has no delete endpoint.",
                );
                if (ok) seedMut.mutate();
              }}
              disabled={seedMut.isPending || accounts.length === 0}
              className="w-full h-9 rounded-lg border border-border text-xs font-semibold hover:bg-muted inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              {seedMut.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <History className="size-3.5" />}
              {seedMut.isPending ? "Posting transactions…" : "Fill 6 months of history"}
            </button>
            <p className="text-[11px] text-muted-foreground">
              These call the bank's POST endpoints for real — new records appear across the app after the next sync. The
              sandbox has no delete endpoint, so anything posted here is permanent.
            </p>
          </div>
        ) : <div className="py-3 text-sm text-muted-foreground">Could not check connection</div>}
      </Group>

      <Group icon={Bell} title="Notifications">
        <Row label="Push notifications" desc="Real-time alerts on your device" control={<Toggle pref="pushNotifications" />} />
        <Row label="Email digests" desc="Weekly financial summary every Sunday" control={<Toggle pref="emailDigests" />} />
        <Row label="Fraud alerts" desc="Always on — cannot be disabled" control={<span className="text-xs text-muted-foreground">Always on</span>} />
        <Row label="Bill reminders" desc="3 days before due date" control={<Toggle pref="billReminders" />} />
      </Group>

      <Group icon={Shield} title="Security">
        <Row label="Two-factor authentication" desc="Required for logins from new devices" control={<Toggle pref="twoFactor" />} />
        <Row
          label="Require 2FA for transfers > $500"
          desc={prefs.twoFactor ? "Extra layer for large moves" : "Turn on two-factor authentication first"}
          control={<Toggle pref="twoFactorLargeTransfers" disabled={!prefs.twoFactor} />}
        />
        <Row label="Biometric unlock" desc="Face ID / fingerprint on this device" control={<Toggle pref="biometric" />} />
      </Group>

      <Group icon={DollarSign} title="Regional">
        <Row
          label="Currency"
          desc="Applies to every amount across the app"
          control={<Choice pref="currency" options={Object.entries(CURRENCIES).map(([value, c]) => ({ value, label: c.label }))} />}
        />
        <Row
          label="Language"
          desc="Sets number and date formatting"
          control={<Choice pref="language" options={Object.entries(LANGUAGES).map(([value, label]) => ({ value, label }))} />}
        />
      </Group>

      <Group icon={Palette} title="Appearance">
        <Row
          label="Theme"
          desc={prefs.theme === "system" ? "Following your operating system" : `Forced ${prefs.theme}`}
          control={<Choice pref="theme" options={[{ value: "system", label: "System" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />}
        />
        <Row label="Compact mode" desc="Denser layouts for pros" control={<Toggle pref="compact" />} />
      </Group>



      <ConfirmDialog />
    </div>
  );
}
