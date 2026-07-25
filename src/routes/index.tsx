import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Building2,
  Command,
  LineChart,
  Send,
  Shield,
  Sparkles,
  Wallet,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Dashboard,
  head: () => ({
    meta: [
      { title: "Command · SOICA finOS" },
      {
        name: "description",
        content:
          "Real-time financial health, runway, and ScamShield fraud monitoring for your business — powered by SOICA finOS.",
      },
      { property: "og:title", content: "Command · SOICA finOS" },
      {
        property: "og:description",
        content:
          "One command center for cashflow forecasting, fraud shielding, and what-if simulation.",
      },
    ],
  }),
});

type NavKey = "command" | "treasury" | "accounts" | "forecasts" | "shield";

const NAV: { key: NavKey; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { key: "command", label: "Command", icon: Command },
  { key: "treasury", label: "Treasury", icon: Wallet },
  { key: "accounts", label: "Accounts", icon: Building2 },
  { key: "forecasts", label: "Forecasts", icon: LineChart },
  { key: "shield", label: "ScamShield", icon: Shield },
];

const FORECAST = [
  { m: "Mar", actual: 1180, projected: null as number | null },
  { m: "Apr", actual: 1210, projected: null },
  { m: "May", actual: 1175, projected: null },
  { m: "Jun", actual: 1230, projected: null },
  { m: "Jul", actual: 1248, projected: 1248 },
  { m: "Aug", actual: null, projected: 1272 },
  { m: "Sep", actual: null, projected: 1244 },
  { m: "Oct", actual: null, projected: 1290 },
  { m: "Nov", actual: null, projected: 1315 },
  { m: "Dec", actual: null, projected: 1352 },
];

type Risk = "verified" | "recurring" | "anomalous" | "high";
const TX: {
  code: string;
  name: string;
  meta: string;
  amount: string;
  risk: Risk;
  tag: string;
  explain: string;
}[] = [
  {
    code: "AWS",
    name: "Amazon Web Services",
    meta: "Cloud Infrastructure · ap-south-1",
    amount: "-$4,200.00",
    risk: "verified",
    tag: "Verified Vendor",
    explain: "Recurring vendor. Amount within 2% of 6-month average.",
  },
  {
    code: "STR",
    name: "Stripe Transfer",
    meta: "Unusual high-volume sweep",
    amount: "+$124,500.00",
    risk: "anomalous",
    tag: "Anomalous Volume",
    explain: "3.8× larger than the median Stripe payout for this account.",
  },
  {
    code: "GLB",
    name: "Global Logistics LLC",
    meta: "New payee · first-time transfer",
    amount: "-$8,400.00",
    risk: "high",
    tag: "High Risk",
    explain:
      "New payee, IFSC routes through a jurisdiction not linked to any prior vendor.",
  },
  {
    code: "ADB",
    name: "Adobe Systems",
    meta: "Creative Cloud Subscription",
    amount: "-$52.99",
    risk: "recurring",
    tag: "Recurring",
    explain: "Monthly subscription, unchanged 11 months.",
  },
  {
    code: "PYR",
    name: "Payroll · July",
    meta: "24 employees · verified batch",
    amount: "-$186,400.00",
    risk: "verified",
    tag: "Verified Payroll",
    explain: "Matches HRIS batch #JUL-24. All recipients previously paid.",
  },
];

const RISK_STYLES: Record<Risk, string> = {
  verified: "bg-zinc-100 text-zinc-600 ring-black/5",
  recurring: "bg-zinc-100 text-zinc-600 ring-black/5",
  anomalous: "bg-amber-50 text-amber-700 ring-amber-700/10",
  high: "bg-red-50 text-red-700 ring-red-700/15",
};

const SCENARIOS = [
  { id: "delay", label: "Delay Q3 Expansion", runway: 21.6, savings: 18400 },
  { id: "hire", label: "Hire 2 Senior Engineers", runway: 14.2, savings: -32000 },
  { id: "raise", label: "Raise Pricing 8%", runway: 22.9, savings: 24800 },
];

function Dashboard() {
  const [active, setActive] = useState<NavKey>("command");
  const [scenarioId, setScenarioId] = useState("delay");
  const scenario = useMemo(
    () => SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0],
    [scenarioId],
  );

  const [messages, setMessages] = useState<
    { from: "ai" | "user"; text: string; cite?: string }[]
  >([
    {
      from: "ai",
      text: "Burn rate rose 4% this month — flagged a duplicate DataDog subscription.",
    },
    { from: "user", text: "What happens if I cancel the redundant one?" },
    {
      from: "ai",
      text: "Canceling DataDog (Legacy) adds $1,200 to monthly cashflow and extends runway by 0.4 months.",
      cite: "Accounts Payable Report #442-A",
    },
  ]);
  const [draft, setDraft] = useState("");

  const send = () => {
    if (!draft.trim()) return;
    const q = draft.trim();
    setMessages((m) => [
      ...m,
      { from: "user", text: q },
      {
        from: "ai",
        text: "Analyzing across 3 linked accounts and the last 90 days of transactions…",
        cite: "Live sync · " + new Date().toLocaleTimeString(),
      },
    ]);
    setDraft("");
  };

  return (
    <div className="min-h-screen bg-surface text-zinc-900">
      <div className="flex h-screen overflow-hidden">
        {/* Left rail */}
        <nav className="w-60 bg-panel border-r border-zinc-950/5 flex flex-col py-6 shrink-0">
          <div className="px-6 mb-10">
            <span className="text-sm font-semibold tracking-tight text-zinc-900">
              SOICA <span className="text-zinc-400 font-medium">finOS</span>
            </span>
          </div>

          <div className="flex-1 px-3 space-y-1">
            {NAV.map(({ key, label, icon: Icon }) => {
              const on = active === key;
              return (
                <button
                  key={key}
                  onClick={() => setActive(key)}
                  className={
                    "w-full flex items-center pl-2 pr-3 py-2 text-sm font-medium rounded-md transition-colors " +
                    (on
                      ? "bg-zinc-950/5 text-zinc-900 ring-1 ring-black/5"
                      : "text-zinc-500 hover:text-zinc-900")
                  }
                >
                  <Icon className="size-4 mr-2 shrink-0" strokeWidth={1.75} />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="px-6">
            <div className="p-3 bg-white ring-1 ring-black/5 rounded-lg">
              <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider mb-2">
                Entity
              </p>
              <p className="text-sm font-medium text-zinc-900">Acme Holdings Ltd.</p>
              <p className="text-[11px] text-zinc-400 mt-1">3 linked accounts · live</p>
            </div>
          </div>
        </nav>

        {/* Main */}
        <main className="flex-1 overflow-y-auto">
          <section className="py-12">
            <div className="max-w-5xl mx-auto px-8">
              <header className="mb-12">
                <div className="flex items-end justify-between mb-8 gap-8">
                  <div className="max-w-[48ch]">
                    <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-widest mb-3">
                      Command · Live
                    </p>
                    <h1 className="text-4xl font-semibold text-zinc-900 tracking-tight leading-tight text-balance mb-2">
                      Financial health is resilient.
                    </h1>
                    <p className="text-zinc-500 text-pretty">
                      Runway expanded 3.2 months after Q3 tax optimization and organic
                      growth across SaaS subscriptions.
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-5xl font-medium text-zinc-900 mb-1 tabular-nums">
                      84<span className="text-xl text-zinc-400">/100</span>
                    </div>
                    <div className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold uppercase tracking-wider ring-1 ring-emerald-700/10">
                      Strong Trajectory
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  <Kpi label="Projected Runway" value="18.4 Months" bar={0.75} sub="+3.2 mo QoQ" />
                  <Kpi label="Net Burn (Avg)" value="$42,800" sub="-12.4% from last period" />
                  <Kpi label="Total Liquidity" value="$1,248,000" sub="3 linked accounts" />
                </div>
              </header>

              {/* Forecast */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-medium text-zinc-900">Cashflow Forecast</h2>
                  <div className="flex items-center space-x-2 text-xs text-zinc-500">
                    <span className="size-2 rounded-full bg-zinc-900" />
                    <span>Actual</span>
                    <span className="size-2 rounded-full border border-zinc-300 ml-2" />
                    <span>Projected</span>
                  </div>
                </div>
                <div className="w-full h-64 bg-white ring-1 ring-black/5 rounded-[12px] p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={FORECAST} margin={{ top: 10, right: 12, bottom: 0, left: -10 }}>
                      <defs>
                        <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#18181b" stopOpacity={0.15} />
                          <stop offset="100%" stopColor="#18181b" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="projFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#059669" stopOpacity={0.12} />
                          <stop offset="100%" stopColor="#059669" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#00000008" vertical={false} />
                      <XAxis
                        dataKey="m"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#a1a1aa", fontSize: 11 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#a1a1aa", fontSize: 11 }}
                        tickFormatter={(v) => `$${v}k`}
                        width={56}
                      />
                      <Tooltip
                        cursor={{ stroke: "#00000015" }}
                        contentStyle={{
                          background: "#fff",
                          border: "1px solid rgba(0,0,0,0.06)",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        formatter={(v: number | null) => (v ? [`$${v}k`, ""] : ["—", ""])}
                      />
                      <Area
                        type="monotone"
                        dataKey="actual"
                        stroke="#18181b"
                        strokeWidth={2}
                        fill="url(#actualFill)"
                        connectNulls={false}
                      />
                      <Area
                        type="monotone"
                        dataKey="projected"
                        stroke="#059669"
                        strokeWidth={2}
                        strokeDasharray="4 4"
                        fill="url(#projFill)"
                        connectNulls={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Transactions & simulator */}
              <div className="grid grid-cols-5 gap-8">
                <div className="col-span-3">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-zinc-900 flex items-center gap-2">
                      <Shield className="size-4 text-zinc-400" strokeWidth={1.75} />
                      ScamShield · Live Risk Monitor
                    </h3>
                    <span className="text-[10px] text-zinc-400 uppercase tracking-widest">
                      5 today
                    </span>
                  </div>
                  <div className="bg-white ring-1 ring-black/5 rounded-[12px] divide-y divide-zinc-950/5">
                    {TX.map((t) => (
                      <details key={t.code} className="group">
                        <summary className="p-4 flex items-center justify-between cursor-pointer list-none">
                          <div className="flex items-center space-x-4">
                            <div className="size-8 bg-zinc-100 rounded flex items-center justify-center text-[10px] font-bold text-zinc-500">
                              {t.code}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-zinc-900">{t.name}</p>
                              <p className="text-xs text-zinc-500">{t.meta}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-zinc-900 tabular-nums">
                              {t.amount}
                            </p>
                            <span
                              className={
                                "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ring-1 " +
                                RISK_STYLES[t.risk]
                              }
                            >
                              {t.tag}
                            </span>
                          </div>
                        </summary>
                        <div className="px-4 pb-4 -mt-1 text-xs text-zinc-500 pl-16">
                          {t.explain}
                        </div>
                      </details>
                    ))}
                  </div>
                </div>

                <div className="col-span-2">
                  <h3 className="text-sm font-medium text-zinc-900 mb-4 flex items-center gap-2">
                    <Sparkles className="size-4 text-zinc-400" strokeWidth={1.75} />
                    Financial Twin · Simulator
                  </h3>
                  <div className="p-6 bg-zinc-900 text-zinc-100 ring-1 ring-white/10 rounded-[12px]">
                    <p className="text-[10px] text-zinc-400 mb-4 font-medium uppercase tracking-widest">
                      Scenario
                    </p>
                    <div className="space-y-1 mb-6">
                      {SCENARIOS.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setScenarioId(s.id)}
                          className={
                            "w-full text-left px-3 py-2 rounded-md text-sm transition-colors " +
                            (s.id === scenarioId
                              ? "bg-white/10 text-white ring-1 ring-white/15"
                              : "text-zinc-400 hover:text-white")
                          }
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-4 pt-4 border-t border-white/10">
                      <Row label="New Runway">
                        <span className="text-lg font-medium text-emerald-400 tabular-nums">
                          {scenario.runway.toFixed(1)} Months
                        </span>
                      </Row>
                      <Row label="Monthly Cash Impact">
                        <span
                          className={
                            "text-lg font-medium tabular-nums " +
                            (scenario.savings >= 0 ? "text-white" : "text-red-400")
                          }
                        >
                          {scenario.savings >= 0 ? "+" : "−"}$
                          {Math.abs(scenario.savings).toLocaleString()}
                        </span>
                      </Row>
                    </div>
                    <button className="mt-6 w-full flex items-center justify-center gap-1.5 pl-2 pr-3 py-2 text-sm font-medium bg-white text-zinc-900 rounded-md transition-transform hover:-translate-y-px">
                      Apply Simulation
                      <ArrowUpRight className="size-3.5" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Copilot */}
        <aside className="w-80 bg-panel border-l border-zinc-950/5 flex flex-col shrink-0">
          <div className="p-6 border-b border-zinc-950/5">
            <h2 className="text-sm font-semibold text-zinc-900 flex items-center">
              <span className="size-2 rounded-full bg-emerald-500 mr-2" />
              Financial Copilot
            </h2>
            <p className="text-[11px] text-zinc-400 mt-1">Grounded in your live data</p>
          </div>

          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map((m, i) =>
              m.from === "user" ? (
                <div key={i} className="max-w-[35ch] ml-auto">
                  <div className="p-3 bg-zinc-900 text-white rounded-lg text-sm leading-relaxed">
                    {m.text}
                  </div>
                </div>
              ) : (
                <div key={i} className="max-w-[35ch]">
                  <div className="p-3 bg-white ring-1 ring-black/5 rounded-lg space-y-2">
                    <p className="text-sm text-zinc-600 leading-relaxed">{m.text}</p>
                    {m.cite ? (
                      <div className="pt-2 border-t border-zinc-950/5">
                        <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-0.5">
                          Cited
                        </p>
                        <p className="text-[11px] text-zinc-500 italic">"{m.cite}"</p>
                      </div>
                    ) : null}
                  </div>
                </div>
              ),
            )}
          </div>

          <div className="p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="relative"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                type="text"
                placeholder="Ask Copilot…"
                className="w-full bg-white ring-1 ring-black/5 rounded-md py-2 pl-3 pr-9 text-sm focus:outline-none focus:ring-zinc-900/20 placeholder:text-zinc-400"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded text-zinc-400 hover:text-zinc-900 transition-colors"
                aria-label="Send"
              >
                <Send className="size-3.5" strokeWidth={2} />
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  sub,
  bar,
}: {
  label: string;
  value: string;
  sub?: string;
  bar?: number;
}) {
  return (
    <div className="p-6 bg-white ring-1 ring-black/5 rounded-[12px]">
      <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-widest mb-1">
        {label}
      </p>
      <p className="text-2xl font-medium text-zinc-900 tabular-nums">{value}</p>
      {typeof bar === "number" ? (
        <div className="mt-4 h-1 w-full bg-zinc-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full"
            style={{ width: `${Math.round(bar * 100)}%` }}
          />
        </div>
      ) : null}
      {sub ? <p className="mt-2 text-xs text-zinc-400">{sub}</p> : null}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-zinc-300">{label}</span>
      {children}
    </div>
  );
}
