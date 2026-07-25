import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Mail, Lock, Sparkles, Wand2, Loader2, Building2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getSession, signIn } from "@/lib/session";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — SOICA finOS" },
      { name: "description", content: "Sign in to your SOICA finOS command center." },
      { property: "og:title", content: "Sign in — SOICA finOS" },
      { property: "og:description", content: "Access your AI financial operating system." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (getSession()) navigate({ to: "/dashboard" });
  }, [navigate]);

  // The hackathon bank credentials live server-side (BANK_USERNAME / BANK_PASSWORD)
  // so they're never shipped in the client bundle — the button fetches them on click.
  const autofill = useMutation({
    mutationFn: async () => {
      const { getDemoCredentials } = await import("@/lib/live.functions");
      return getDemoCredentials();
    },
    onSuccess: (creds) => {
      if (!creds.available) {
        toast.error("No bank credentials configured", { description: "Set BANK_USERNAME and BANK_PASSWORD in .env" });
        return;
      }
      setEmail(creds.username);
      setPassword(creds.password);
      setStatus("Hackathon bank credentials filled — press Sign in to pull live accounts.");
      toast.success("Credentials filled");
    },
    onError: (e) => toast.error(`Could not load credentials: ${(e as Error).message}`),
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@") || !password) return;
    setBusy(true);
    setStatus("Authenticating with the bank…");
    try {
      const { bankLogin } = await import("@/lib/live.functions");
      const res = await bankLogin({ data: { username: email, password } });

      if (res.ok) {
        toast.success(`Signed in to the bank — ${res.accounts} live account${res.accounts === 1 ? "" : "s"}`);
        // Drop any cached sample data so the dashboard opens on live figures.
        qc.removeQueries({ queryKey: ["bank"] });
      } else {
        // A failed bank auth still lets you in on sample data — but say so plainly.
        toast.warning("Bank sign-in failed — showing sample data", { description: res.error });
      }
      signIn(email);
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(`Sign-in error: ${(err as Error).message}`);
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground">
      {/* Left panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-primary via-primary to-accent text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 opacity-20" aria-hidden>
          <div className="absolute top-10 left-10 size-72 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-10 right-10 size-96 rounded-full bg-white/10 blur-3xl" />
        </div>
        <Link to="/" className="relative flex items-center gap-2">
          <div className="size-9 rounded-xl bg-white/20 backdrop-blur grid place-items-center">
            <span className="font-black text-sm">S</span>
          </div>
          <span className="font-display font-bold tracking-tight">SOICA finOS</span>
        </Link>
        <div className="relative">
          <Sparkles className="size-8 mb-4" />
          <p className="font-display text-3xl xl:text-4xl font-bold leading-tight">
            "It replaced our fractional CFO in the first month — and never sleeps."
          </p>
          <p className="mt-4 text-sm opacity-80">Priya M. · CEO, Northwind Robotics</p>
        </div>
        <p className="relative text-xs opacity-70">© 2026 SOICA finOS. All rights reserved.</p>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">
            <div className="size-9 rounded-xl gradient-primary grid place-items-center shadow-glow">
              <span className="text-primary-foreground font-black text-sm">S</span>
            </div>
            <span className="font-display font-bold">SOICA finOS</span>
          </Link>

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with your bank ID to pull live accounts and transactions. Press{" "}
            <span className="font-semibold text-foreground">Autofill</span> to use the hackathon sandbox credentials.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider" htmlFor="email">Email</label>
              <div className="mt-1.5 relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-lg bg-muted/50 border border-border focus:border-primary focus:bg-background focus:outline-none focus:shadow-glow text-sm transition-all"
                  placeholder="you@company.com"
                />
              </div>
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider" htmlFor="password">Password</label>
                {/* ponytail: demo auth accepts any credentials, so there's nothing to
                    reset — say so instead of faking a reset email. */}
                <button
                  type="button"
                  onClick={() => toast.info("No password to reset", { description: "This demo accepts any email and password. Continue as guest if you'd rather skip it." })}
                  className="text-xs text-primary hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <div className="mt-1.5 relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <input
                  id="password"
                  type="password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-lg bg-muted/50 border border-border focus:border-primary focus:bg-background focus:outline-none focus:shadow-glow text-sm transition-all"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input type="checkbox" defaultChecked className="rounded border-border accent-primary" />
              Keep me signed in for 30 days
            </label>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy || !email || !password}
                className="flex-1 h-11 rounded-lg gradient-primary text-primary-foreground font-semibold shadow-glow hover-lift inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {busy ? (<><Loader2 className="size-4 animate-spin" /> Signing in…</>) : (<>Sign in <ArrowRight className="size-4" /></>)}
              </button>
              <button
                type="button"
                onClick={() => autofill.mutate()}
                disabled={autofill.isPending || busy}
                title="Fill the hackathon bank ID and password"
                className="h-11 px-4 rounded-lg border border-primary/40 bg-primary/10 text-primary font-semibold text-sm hover:bg-primary/20 transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 shrink-0"
              >
                {autofill.isPending ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
                Autofill
              </button>
            </div>

            {status && (
              <p className="text-xs text-muted-foreground bg-muted/40 rounded-lg px-3 py-2 flex items-start gap-1.5">
                <Building2 className="size-3.5 mt-0.5 shrink-0 text-primary" /> {status}
              </p>
            )}

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
              <div className="relative flex justify-center"><span className="bg-background px-3 text-xs text-muted-foreground">or</span></div>
            </div>

            <button
              type="button"
              onClick={() => {
                signIn("guest@finos.demo");
                toast.info("Guest mode", { description: "No bank session — pages fall back to sample data." });
                navigate({ to: "/dashboard" });
              }}
              className="w-full h-11 rounded-lg border border-border bg-card font-semibold text-sm hover:bg-muted transition-colors"
            >
              Continue as guest (sample data)
            </button>
          </form>

          <p className="mt-8 text-xs text-center text-muted-foreground">
            No account? <Link to="/login" className="text-primary hover:underline">It's created automatically.</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
