import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Mail, Lock, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { getSession, signIn } from "@/lib/session";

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
  const [email, setEmail] = useState("founder@acme.co");
  const [password, setPassword] = useState("demo1234");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (getSession()) navigate({ to: "/dashboard" });
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    signIn(email);
    navigate({ to: "/dashboard" });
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
          <p className="mt-2 text-sm text-muted-foreground">Sign in to your command center. Any email + password works for the demo.</p>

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
                <button type="button" className="text-xs text-primary hover:underline">Forgot?</button>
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

            <button
              type="submit"
              disabled={busy}
              className="w-full h-11 rounded-lg gradient-primary text-primary-foreground font-semibold shadow-glow hover-lift inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {busy ? "Signing in…" : (<>Sign in <ArrowRight className="size-4" /></>)}
            </button>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
              <div className="relative flex justify-center"><span className="bg-background px-3 text-xs text-muted-foreground">or</span></div>
            </div>

            <button
              type="button"
              onClick={() => { signIn("guest@finos.demo"); navigate({ to: "/dashboard" }); }}
              className="w-full h-11 rounded-lg border border-border bg-card font-semibold text-sm hover:bg-muted transition-colors"
            >
              Continue as guest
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
