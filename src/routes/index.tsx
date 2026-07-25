import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Shield, LineChart, MessageSquare, Workflow, Wallet, Sparkles, Check } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SOICA finOS — The AI Financial Operating System for SMBs" },
      { name: "description", content: "One command center for cash, fraud protection, forecasting, and AI-powered financial coaching. Sign in to explore your live dashboard." },
      { property: "og:title", content: "SOICA finOS — The AI Financial Operating System" },
      { property: "og:description", content: "AI CFO, ScamShield fraud scoring, Financial Twin simulator, and Copilot — one system across every account." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: LandingPage,
});

const FEATURES = [
  { icon: Wallet, title: "Unified Accounts", desc: "Aggregate balances and transactions from every bank into one view." },
  { icon: LineChart, title: "Financial Insights", desc: "Category spend, income vs. expense trends, and anomaly detection." },
  { icon: Shield, title: "ScamShield", desc: "AI risk-scored every transaction; block fraud before it settles." },
  { icon: Sparkles, title: "Financial Twin", desc: "Simulate hires, price changes, and cuts — see runway in real time." },
  { icon: MessageSquare, title: "Copilot", desc: "Ask anything about your money. Grounded in your live data, not hallucinated." },
  { icon: Workflow, title: "Workflow Automation", desc: "Natural-language rules for approvals, notifications, and transfers." },
];

function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-background/70 border-b border-border">
        <div className="max-w-6xl mx-auto flex items-center justify-between h-16 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-9 rounded-xl gradient-primary grid place-items-center shadow-glow">
              <span className="text-primary-foreground font-black text-sm">S</span>
            </div>
            <span className="font-display font-bold tracking-tight">SOICA <span className="text-primary">finOS</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how" className="hover:text-foreground transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="hidden sm:inline-flex text-sm text-muted-foreground hover:text-foreground px-3 py-2 rounded-lg transition-colors">
              Sign in
            </Link>
            <Link to="/login" className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg gradient-primary text-primary-foreground text-sm font-semibold shadow-glow hover-lift">
              Get started <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 -z-10 opacity-40" aria-hidden>
          <div className="absolute top-20 left-1/2 -translate-x-1/2 size-[600px] rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute top-40 right-10 size-[400px] rounded-full bg-accent/20 blur-3xl" />
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-16 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-muted/50 text-xs text-muted-foreground mb-6 animate-fade-in">
            <span className="size-1.5 rounded-full bg-primary animate-pulse-ring" />
            v1.0 · Now with Financial Twin
          </span>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.05] max-w-4xl mx-auto animate-fade-in-up">
            The AI Financial <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Operating System</span> for your business.
          </h1>
          <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto animate-fade-in-up">
            SOICA finOS unifies every bank account, scores every transaction for fraud, forecasts runway in real time, and answers questions like a CFO who never sleeps.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center animate-fade-in-up">
            <Link to="/login" className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl gradient-primary text-primary-foreground font-semibold shadow-glow hover-lift">
              Launch dashboard <ArrowRight className="size-4" />
            </Link>
            <a href="#features" className="inline-flex items-center justify-center h-12 px-6 rounded-xl border border-border bg-card text-foreground font-semibold hover:bg-muted transition-colors">
              See what's inside
            </a>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Live Open Banking data · Sign in with your bank ID · Autofill for the sandbox account</p>
        </div>

        {/* Preview card */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-16">
          <div className="rounded-2xl border border-border bg-card shadow-elegant overflow-hidden">
            <div className="h-8 bg-muted/50 border-b border-border flex items-center gap-1.5 px-3">
              <span className="size-2.5 rounded-full bg-destructive/60" />
              <span className="size-2.5 rounded-full bg-accent/60" />
              <span className="size-2.5 rounded-full bg-primary/60" />
            </div>
            <div className="grid sm:grid-cols-3 gap-3 p-4 sm:p-6">
              {[
                { label: "Total Liquidity", value: "$1.24M", trend: "+4.2%" },
                { label: "Runway", value: "18.6 mo", trend: "+1.2 mo" },
                { label: "Health Score", value: "92", trend: "Excellent" },
              ].map((k) => (
                <div key={k.label} className="p-4 rounded-xl bg-muted/40 border border-border">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">{k.label}</div>
                  <div className="mt-1 text-2xl font-display font-bold">{k.value}</div>
                  <div className="text-xs text-primary mt-1">{k.trend}</div>
                </div>
              ))}
            </div>
            <div className="h-40 mx-4 sm:mx-6 mb-6 rounded-xl bg-gradient-to-b from-primary/10 to-transparent border border-border grid place-items-center">
              <LineChart className="size-16 text-primary/40" strokeWidth={1} />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 sm:py-24 border-t border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">Everything you need</p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">One system. Every financial job.</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="p-6 rounded-2xl bg-card border border-border hover-lift transition-all">
                <div className="size-10 rounded-xl bg-primary/10 grid place-items-center mb-4">
                  <f.icon className="size-5 text-primary" />
                </div>
                <h3 className="font-display font-bold text-lg mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-16 sm:py-24 border-t border-border bg-muted/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">How it works</p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">From signup to CFO-grade in 60 seconds.</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { n: "01", t: "Connect accounts", d: "Securely link your bank accounts. We aggregate balances and transactions in real time." },
              { n: "02", t: "Get insights", d: "Automatic categorization, spend analysis, anomaly detection, and health scoring." },
              { n: "03", t: "Ask & automate", d: "Talk to Copilot. Build workflows in plain English. Let the twin simulate your future." },
            ].map((s) => (
              <div key={s.n} className="p-6 rounded-2xl bg-card border border-border">
                <div className="text-4xl font-display font-bold bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent">{s.n}</div>
                <h3 className="font-display font-bold text-lg mt-3">{s.t}</h3>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 sm:py-24 border-t border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">Pricing</p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">Free while in preview.</h2>
          <p className="mt-4 text-muted-foreground">Every feature. Every account. No paywalls until we ship v2.</p>
          <div className="mt-10 max-w-md mx-auto p-8 rounded-2xl bg-card border border-primary/40 shadow-elegant">
            <div className="text-sm uppercase tracking-wider text-primary font-semibold">Founder Preview</div>
            <div className="mt-2 flex items-baseline justify-center gap-1">
              <span className="font-display text-6xl font-bold">$0</span>
              <span className="text-muted-foreground">/mo</span>
            </div>
            <ul className="mt-6 space-y-2 text-sm text-left">
              {["Unlimited accounts", "ScamShield fraud scoring", "Financial Twin scenarios", "Copilot & automations", "Priority support"].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="size-4 text-primary shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link to="/login" className="mt-6 inline-flex w-full items-center justify-center gap-2 h-11 rounded-xl gradient-primary text-primary-foreground font-semibold shadow-glow hover-lift">
              Get started free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div>© 2026 SOICA finOS · Built for founders who own their numbers.</div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
