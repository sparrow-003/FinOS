import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { currency } from "@/lib/finos-data";
import { useCreatePayment, usePayments, useAccounts } from "@/lib/data-service";
import { SectionHeading } from "@/components/finos-ui";
import { cn } from "@/lib/utils";
import {
  Send, ArrowRight, CheckCircle2, Loader2, Wallet, Clock,
  Shield, Fingerprint, Banknote, ArrowLeft,   Star,
  Building2, Phone, Mail, User, X, Lock,
} from "lucide-react";
import { useConfirm } from "@/hooks/use-confirm";
import { useRateLimit } from "@/hooks/use-rate-limit";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/payments")({
  head: () => ({
    meta: [
      { title: "Payments · SOICA finOS" },
      { name: "description", content: "Send money, pay bills, manage transfers." },
      { property: "og:title", content: "Payments · SOICA finOS" },
      { property: "og:description", content: "Secure UPI-style payments with PIN verification." },
    ],
  }),
  component: Payments,
});

const FREQUENCIES = ["One-time", "Daily", "Weekly", "Monthly", "Quarterly", "Yearly"];

function Payments() {
  const { data: accounts = [] } = useAccounts();
  const { data: recentPayments = [] } = usePayments();
  const createPayment = useCreatePayment();
  const checking = accounts.filter((a) => a.type === "checking" || a.type === "savings");
  const [step, setStep] = useState<"form" | "review" | "pin" | "processing" | "success">("form");
  const [form, setForm] = useState({
    from: checking[0]?.id ?? "",
    to: "",
    amount: "",
    reference: "",
    frequency: "One-time",
    date: new Date().toISOString().split("T")[0],
  });
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const { confirm: confirmDialog, ConfirmDialog } = useConfirm();
  const paymentRateLimit = useRateLimit(async () => {
    return createPayment.mutateAsync({
      recipient: form.to, amount, reference: form.reference,
      frequency: form.frequency === "One-time" ? undefined : form.frequency,
      fromAccountId: form.from,
    });
  }, 5, 60000);

  const fromAcct = checking.find((a) => a.id === form.from);
  const amount = Number.parseFloat(form.amount) || 0;
  const insufficient = fromAcct && amount > Math.abs(fromAcct.balance);

  const review = useCallback(() => {
    if (!form.from || !form.to || !form.amount || insufficient) return;
    setStep("review");
  }, [form, insufficient]);

  const requestPin = useCallback(async () => {
    const ok = await confirmDialog("Confirm payment?", `Send ${currency(amount)} to ${form.to}?`);
    if (!ok) return;
    setPin("");
    setPinError(false);
    setStep("pin");
  }, [confirmDialog, amount, form.to]);

  const verifyPin = useCallback(async () => {
    if (pin === "1234") {
      setStep("processing");
      await new Promise((r) => setTimeout(r, 1500));
      const result = await paymentRateLimit.call();
      if (result === undefined) return;
      setStep("success");
    } else {
      setPinError(true);
      setTimeout(() => setPinError(false), 800);
      setPin("");
    }
  }, [pin, paymentRateLimit]);

  const reset = useCallback(() => {
    setForm({ from: checking[0]?.id ?? "", to: "", amount: "", reference: "", frequency: "One-time", date: new Date().toISOString().split("T")[0] });
    setStep("form");
    setPin("");
  }, [checking]);

  const fillQuick = useCallback((label: string, val: string) => {
    setForm((f) => ({ ...f, to: label, amount: val }));
    setStep("form");
  }, []);

  const selectRecipient = useCallback((name: string) => {
    setForm((f) => ({ ...f, to: name }));
  }, []);

  const pinDigits = pin.split("");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SectionHeading eyebrow="Money Movement" title="Smart Payments" description="Secure UPI-style payments with PIN verification." />

      {step === "success" ? (
        <div className="max-w-md mx-auto space-y-6 animate-in fade-in-0 zoom-in-95 duration-300">
          <div className="p-8 rounded-2xl bg-gradient-to-br from-success/10 to-success/5 border border-success/20 text-center">
            <div className="size-16 rounded-full bg-success/15 mx-auto grid place-items-center mb-4">
              <CheckCircle2 className="size-8 text-success" />
            </div>
            <h2 className="text-2xl font-bold font-display text-success mb-1">Payment successful!</h2>
            <p className="text-4xl font-bold font-display mt-3">{currency(amount)}</p>
            <p className="text-sm text-muted-foreground mt-2">sent to <span className="font-semibold text-foreground">{form.to}</span></p>
            <div className="mt-6 p-4 rounded-xl bg-background/80 text-left text-xs space-y-2 border border-border/50">
              <Row label="From" value={`${fromAcct?.name} (${fromAcct?.bank})`} />
              <Row label="To" value={form.to} />
              <Row label="Reference" value={form.reference || "—"} />
              <Row label="Date" value={new Date(form.date).toLocaleDateString()} />
              <Row label="Status" value={<span className="flex items-center gap-1 text-success"><CheckCircle2 className="size-3" /> Completed</span>} />
              <Row label="Transaction ID" value={`TXN${Date.now().toString(36).toUpperCase()}`} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={reset} className="flex-1 h-12 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 inline-flex items-center justify-center gap-2">
              <Send className="size-4" /> Send another
            </button>
            <button onClick={() => setStep("form")} className="h-12 px-5 rounded-xl border border-border text-sm font-semibold hover:bg-muted">
              Done
            </button>
          </div>
        </div>
      ) : step === "pin" ? (
        <div className="max-w-sm mx-auto animate-in fade-in-0 zoom-in-95 duration-300">
          <div className="p-6 bg-card border border-border rounded-2xl shadow-card text-center">
            <div className="size-14 rounded-full bg-primary/10 mx-auto grid place-items-center mb-3">
              <Lock className="size-6 text-primary" />
            </div>
            <h2 className="text-lg font-bold font-display">Enter UPI PIN</h2>
            <p className="text-xs text-muted-foreground mt-1">Authorize payment of {currency(amount)} to {form.to}</p>
            <div className="flex items-center justify-center gap-3 my-6">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={cn("size-14 rounded-2xl border-2 flex items-center justify-center text-2xl font-bold transition-all duration-100", pinError ? "border-destructive bg-destructive/5 text-destructive shake" : pinDigits[i] ? "border-primary bg-primary/5 text-primary" : "border-border bg-muted")}>
                  {pinDigits[i] ? "●" : ""}
                </div>
              ))}
            </div>
            {pinError && <p className="text-xs text-destructive mb-3">Incorrect PIN. Try again.</p>}
            <div className="grid grid-cols-3 gap-2.5 max-w-[220px] mx-auto">
              {["1","2","3","4","5","6","7","8","9","", "0","⌫"].map((k) => (
                <button key={k} onClick={() => {
                  if (k === "⌫") setPin((p) => p.slice(0, -1));
                  else if (k && pin.length < 4) setPin((p) => p + k);
                }} disabled={!k} className={cn("h-12 rounded-xl text-lg font-bold transition-all active:scale-95", k === "⌫" ? "bg-muted text-muted-foreground hover:bg-muted/70" : k ? "bg-primary/10 text-foreground hover:bg-primary/20" : "invisible")}>
                  {k === "⌫" ? <X className="size-4 mx-auto" /> : k}
                </button>
              ))}
            </div>
            <button onClick={verifyPin} disabled={pin.length !== 4}
              className="mt-5 w-full h-11 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2">
              <Lock className="size-4" /> Verify & send
            </button>
            <button onClick={() => setStep("review")} className="mt-2 text-xs text-muted-foreground hover:text-foreground">Cancel</button>
          </div>
          <div className="mt-4 p-3 rounded-xl bg-muted/50 text-center text-[10px] text-muted-foreground">
            <Shield className="size-3 inline mr-1" /> Demo PIN: <span className="font-mono font-bold text-foreground">1234</span>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-5">
            <div className={cn("p-6 rounded-2xl border shadow-card transition-all duration-300", step === "review" ? "bg-gradient-to-br from-primary/5 to-transparent border-primary/20" : "bg-card border-border")}>
              {step === "form" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="size-10 rounded-xl bg-primary/10 grid place-items-center"><Banknote className="size-5 text-primary" /></div>
                    <div><p className="font-bold font-display">New payment</p><p className="text-xs text-muted-foreground">Fill in the details below</p></div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">From account</label>
                    <select value={form.from} onChange={(e) => setForm((f) => ({ ...f, from: e.target.value }))}
                      className="mt-1.5 w-full h-12 px-4 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none">
                      {checking.map((a) => (
                        <option key={a.id} value={a.id}>{a.bank} · {a.name} — {currency(Math.abs(a.balance))}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Recipient</label>
                    <div className="relative mt-1.5">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <input value={form.to} onChange={(e) => setForm((f) => ({ ...f, to: e.target.value }))}
                        placeholder="Name, UPI ID, phone, or account"
                        className="w-full h-12 pl-10 pr-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none" />
                    </div>

                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Amount</label>
                      <div className="relative mt-1.5">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-semibold">$</span>
                        <input value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                          placeholder="0.00" type="number" step="0.01"
                          className="w-full h-12 pl-8 pr-3 rounded-xl bg-muted border border-border text-lg font-bold focus:border-primary focus:outline-none" />
                      </div>
                      {insufficient && <p className="mt-1 text-xs text-destructive flex items-center gap-1">Insufficient balance</p>}
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Frequency</label>
                      <select value={form.frequency} onChange={(e) => setForm((f) => ({ ...f, frequency: e.target.value }))}
                        className="mt-1.5 w-full h-12 px-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none">
                        {FREQUENCIES.map((f) => (<option key={f} value={f}>{f}</option>))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Schedule date</label>
                      <input value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} type="date"
                        className="mt-1.5 w-full h-12 px-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none" />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Reference (optional)</label>
                      <input value={form.reference} onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
                        placeholder="Rent, Invoice #123"
                        className="mt-1.5 w-full h-12 px-3 rounded-xl bg-muted border border-border text-sm focus:border-primary focus:outline-none" />
                    </div>
                  </div>
                  <button onClick={review} disabled={!form.from || !form.to || !form.amount || insufficient}
                    className="w-full h-12 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2 mt-2">
                    <ArrowRight className="size-4" /> Continue
                  </button>
                </div>
              )}

              {step === "review" && (
                <div className="space-y-4 animate-in fade-in-0 slide-in-from-right-2 duration-300">
                  <div className="flex items-center gap-2 mb-4">
                    <button onClick={() => setStep("form")} className="size-9 rounded-lg bg-muted grid place-items-center hover:bg-muted/70 transition-colors">
                      <ArrowLeft className="size-4" />
                    </button>
                    <p className="font-bold font-display">Review payment</p>
                  </div>
                  <div className="p-5 rounded-xl bg-gradient-to-br from-primary/5 to-transparent border border-primary/10 text-center">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Amount</p>
                    <p className="text-4xl font-bold font-display mt-1">{currency(amount)}</p>
                    <p className="text-xs text-muted-foreground mt-1">sending to <span className="font-semibold text-foreground">{form.to}</span></p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <Row label="From" value={`${fromAcct?.name} (${fromAcct?.bank})`} />
                    <Row label="To" value={form.to} />
                    <Row label="Frequency" value={form.frequency} />
                    <Row label="Scheduled" value={new Date(form.date).toLocaleDateString()} />
                    {form.reference && <Row label="Reference" value={form.reference} />}
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-accent/5 border border-accent/10 text-xs text-accent-foreground">
                    <Shield className="size-4 shrink-0" /> You'll be asked to enter your UPI PIN on the next screen.
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setStep("form")} className="flex-1 h-12 rounded-xl border border-border text-sm font-semibold hover:bg-muted">Edit</button>
                    <button onClick={requestPin} disabled={createPayment.isPending}
                      className="flex-1 h-12 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-2">
                      {createPayment.isPending ? (<><Loader2 className="size-4 animate-spin" /> Processing...</>) : (<><Lock className="size-4" /> Proceed to PIN</>)}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20">
              <div className="flex items-center gap-3 mb-3">
                <div className="size-10 rounded-xl bg-primary/15 grid place-items-center"><Shield className="size-5 text-primary" /></div>
                <div><p className="text-sm font-bold font-display">Secured by UPI PIN</p><p className="text-[10px] text-muted-foreground">End-to-end encrypted</p></div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">Every payment is protected by your 4-digit UPI PIN. Funds are routed through the optimal channel based on recipient, amount, and timing.</p>
            </div>

            <div className="p-5 bg-card border border-border rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="size-4 text-muted-foreground" />
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Recent payments</p>
              </div>
              <div className="space-y-2">
                {recentPayments.length === 0 && <p className="text-xs text-muted-foreground">No payments yet</p>}
                {recentPayments.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{p.recipient}</p>
                      <p className="text-[10px] text-muted-foreground">{p.status}</p>
                    </div>
                    <span className={cn("text-sm font-semibold tabular-nums", p.amount > 0 ? "text-destructive" : "")}>{currency(p.amount)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 bg-card border border-border rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Star className="size-4 text-accent-foreground" />
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Quick pay</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Rent", val: "1800" },
                  { label: "Electric", val: "95" },
                  { label: "Water", val: "42" },
                  { label: "Phone", val: "79" },
                ].map((p) => (
                  <button key={p.label} onClick={() => fillQuick(p.label, p.val)}
                    className="p-3 rounded-xl bg-muted hover:bg-primary hover:text-primary-foreground transition-all text-left">
                    <p className="text-xs font-semibold">{p.label}</p>
                    <p className="text-[10px] text-muted-foreground">${p.val}/mo</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      <ConfirmDialog />
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-xs font-semibold">{value}</span>
    </div>
  );
}
