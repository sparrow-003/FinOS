// Deterministic seed data + computation helpers for the FinGuard OS demo.
// Per PRD: every number on-screen is computed here, never by the LLM.

export type Account = {
  id: string;
  bank: string;
  name: string;
  last4: string;
  balance: number;
  color: string;
};

export type Category =
  | "payroll" | "cloud" | "saas" | "revenue" | "vendor" | "tax" | "transfer";

export type Transaction = {
  id: string;
  date: string;      // ISO
  accountId: string;
  merchant: string;
  category: Category;
  amount: number;    // negative = outflow
  risk: number;      // 0-100
  reasons: string[]; // ScamShield explanations
  isNewPayee?: boolean;
};

export const ACCOUNTS: Account[] = [
  { id: "hdfc-01",  bank: "HDFC Bank",     name: "Operating",    last4: "4421", balance: 684_200, color: "hsl(199 100% 40%)" },
  { id: "icici-02", bank: "ICICI Bank",    name: "Payroll",      last4: "9182", balance: 412_800, color: "hsl(36 100% 57%)" },
  { id: "sbi-03",   bank: "SBI Corporate", name: "Tax Reserve",  last4: "7710", balance: 151_000, color: "hsl(160 84% 39%)" },
];

const seed = (i: number) => {
  const x = Math.sin(i * 9973.13) * 10000;
  return x - Math.floor(x);
};

const MERCHANTS = [
  { m: "Amazon Web Services", cat: "cloud" as const, base: -4200, risk: 8 },
  { m: "Adobe Creative Cloud", cat: "saas" as const, base: -52.99, risk: 4 },
  { m: "Datadog Inc.",         cat: "saas" as const, base: -1200, risk: 6 },
  { m: "Datadog (Legacy)",     cat: "saas" as const, base: -1200, risk: 62,
    reasons: ["Duplicate active subscription", "Same vendor already billed on the 3rd"] },
  { m: "Slack Technologies",   cat: "saas" as const, base: -320, risk: 4 },
  { m: "Stripe Payout",        cat: "revenue" as const, base: 18_400, risk: 5 },
  { m: "Stripe Sweep",         cat: "revenue" as const, base: 124_500, risk: 71,
    reasons: ["3.8× median payout size", "First sweep this large in 90 days"] },
  { m: "Payroll Batch",        cat: "payroll" as const, base: -186_400, risk: 3 },
  { m: "GST Filing",           cat: "tax" as const, base: -42_800, risk: 2 },
  { m: "Global Logistics LLC", cat: "vendor" as const, base: -8400, risk: 89,
    reasons: [
      "New payee — no prior transaction",
      "IFSC routes through a jurisdiction not linked to any vendor",
      "Requested via email late Friday — social-engineering pattern",
    ] },
  { m: "WeWork India",         cat: "vendor" as const, base: -24_000, risk: 6 },
  { m: "Vercel Inc.",          cat: "cloud" as const, base: -240, risk: 4 },
  { m: "Notion Labs",          cat: "saas" as const, base: -96, risk: 4 },
  { m: "Zoom Video",           cat: "saas" as const, base: -180, risk: 4 },
  { m: "Client · Northwind",   cat: "revenue" as const, base: 42_800, risk: 5 },
  { m: "Client · Umbrella",    cat: "revenue" as const, base: 28_600, risk: 5 },
  { m: "AWS Reserved Instance",cat: "cloud" as const, base: -9800, risk: 6 },
  { m: "Sequoia Insurance",    cat: "vendor" as const, base: -3200, risk: 5 },
];

export const TRANSACTIONS: Transaction[] = (() => {
  const out: Transaction[] = [];
  const today = new Date("2026-07-24T14:00:00Z");
  for (let i = 0; i < 42; i++) {
    const m = MERCHANTS[i % MERCHANTS.length];
    const account = ACCOUNTS[i % ACCOUNTS.length];
    const jitter = (seed(i) - 0.5) * 0.15;
    const amount = Math.round(m.base * (1 + jitter) * 100) / 100;
    const date = new Date(today.getTime() - i * 8.4 * 3600_000).toISOString();
    const reasons =
      "reasons" in m && m.reasons
        ? m.reasons
        : m.risk > 20
        ? ["Amount within normal range", "Vendor recognized"]
        : ["Recurring vendor", "Amount within 5% of 6-month average"];
    out.push({
      id: `tx-${i.toString().padStart(3, "0")}`,
      date,
      accountId: account.id,
      merchant: m.m,
      category: m.cat,
      amount,
      risk: m.risk,
      reasons,
      isNewPayee: m.risk > 60,
    });
  }
  return out;
})();

// ---------- Deterministic computations ----------

export const totalLiquidity = (accounts = ACCOUNTS) =>
  accounts.reduce((s, a) => s + a.balance, 0);

export const monthlyBurn = (tx = TRANSACTIONS) => {
  const out = tx.filter((t) => t.amount < 0 && t.category !== "transfer");
  const total = Math.abs(out.reduce((s, t) => s + t.amount, 0));
  // 42 tx over ~15 days → normalize to monthly
  return Math.round((total / 15) * 30);
};

export const monthlyRevenue = (tx = TRANSACTIONS) => {
  const inflows = tx.filter((t) => t.amount > 0 && t.category === "revenue");
  const total = inflows.reduce((s, t) => s + t.amount, 0);
  return Math.round((total / 15) * 30);
};

export const netBurn = () => Math.max(0, monthlyBurn() - monthlyRevenue());

export const runwayMonths = (adjustment = 0) => {
  const burn = netBurn() - adjustment;
  if (burn <= 0) return 60;
  return Math.round((totalLiquidity() / burn) * 10) / 10;
};

export const healthScore = () => {
  const rw = runwayMonths();
  const rwScore = Math.min(100, (rw / 24) * 60);          // up to 60 from runway
  const flags = TRANSACTIONS.filter((t) => t.risk > 60).length;
  const riskScore = Math.max(0, 30 - flags * 4);          // up to 30 from clean risk
  const diversity = ACCOUNTS.length * 3;                  // up to ~10
  return Math.round(rwScore + riskScore + diversity);
};

export const forecast = (adjustment = 0) => {
  const start = totalLiquidity();
  const burn = Math.max(1000, netBurn() - adjustment);
  const rows: { m: string; actual: number | null; projected: number | null }[] = [];
  const past = ["Mar", "Apr", "May", "Jun", "Jul"];
  const future = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"];
  for (let i = 0; i < past.length; i++) {
    const v = Math.round((start + burn * (past.length - 1 - i)) / 1000);
    rows.push({ m: past[i], actual: v, projected: i === past.length - 1 ? v : null });
  }
  for (let i = 1; i <= future.length; i++) {
    const noise = (seed(i + 3) - 0.5) * 20;
    const v = Math.round((start - burn * i) / 1000 + noise);
    rows.push({ m: future[i - 1], actual: null, projected: Math.max(0, v) });
  }
  return rows;
};

export const spendByCategory = () => {
  const map = new Map<Category, number>();
  for (const t of TRANSACTIONS) {
    if (t.amount >= 0) continue;
    map.set(t.category, (map.get(t.category) ?? 0) + Math.abs(t.amount));
  }
  return [...map.entries()]
    .map(([category, amount]) => ({ category, amount: Math.round(amount) }))
    .sort((a, b) => b.amount - a.amount);
};

export const flaggedTransactions = () =>
  TRANSACTIONS.filter((t) => t.risk >= 40).sort((a, b) => b.risk - a.risk);

export const riskLevel = (r: number) =>
  r >= 70 ? "high" : r >= 40 ? "medium" : r >= 20 ? "low" : "safe";

export const currency = (n: number, opts: { compact?: boolean; sign?: boolean } = {}) => {
  const abs = Math.abs(n);
  const formatted = opts.compact
    ? new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(abs)
    : new Intl.NumberFormat("en-US", { maximumFractionDigits: abs < 100 ? 2 : 0 }).format(abs);
  const sign = opts.sign ? (n < 0 ? "−" : "+") : n < 0 ? "−" : "";
  return `${sign}$${formatted}`;
};

// ---------- Scenarios (Financial Twin) ----------

export type Scenario = {
  id: string;
  label: string;
  description: string;
  monthlyDelta: number; // positive = savings, negative = extra spend
};

export const SCENARIOS: Scenario[] = [
  { id: "hire-2", label: "Hire 2 Senior Engineers", description: "Add ₹32k/mo in fully-loaded salary + benefits.", monthlyDelta: -32_000 },
  { id: "delay-q3", label: "Delay Q3 Expansion", description: "Push Bengaluru office lease and hiring plan to Q1.", monthlyDelta: 18_400 },
  { id: "raise-8", label: "Raise Pricing 8%", description: "Apply blended 8% price increase across SaaS tiers.", monthlyDelta: 24_800 },
  { id: "cancel-dupes", label: "Cancel Duplicate SaaS", description: "Remove Datadog (Legacy) and 2 dormant licenses.", monthlyDelta: 2_400 },
  { id: "aws-reserved", label: "Move AWS to Reserved", description: "Commit to 1-year Reserved Instances for prod.", monthlyDelta: 3_600 },
];
