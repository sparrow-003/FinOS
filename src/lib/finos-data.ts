// Deterministic personal-finance dataset for SOICA finOS.
// Consumer view: accounts, cards, loans, investments, bills, budgets, goals,
// subscriptions, notifications, workflows, rules. Everything computed here.

export type AccountType = "checking" | "savings" | "credit" | "loan" | "investment";

export type Account = {
  id: string;
  bank: string;
  name: string;
  last4: string;
  type: AccountType;
  balance: number;      // for credit: negative = amount owed
  limit?: number;       // for credit cards
  apr?: number;         // for credit/loan
  color: string;
};

export type Category =
  | "groceries" | "dining" | "fuel" | "shopping" | "entertainment"
  | "utilities" | "rent" | "salary" | "transfer" | "subscription"
  | "health" | "travel" | "education" | "investment" | "other";

export type Transaction = {
  id: string;
  date: string;
  accountId: string;
  merchant: string;
  category: Category;
  amount: number;      // negative = outflow
  risk: number;        // 0-100
  reasons: string[];
  isNewPayee?: boolean;
  isSubscription?: boolean;
};

export const ACCOUNTS: Account[] = [
  { id: "chk-01", bank: "Chase",       name: "Everyday Checking", last4: "4421", type: "checking",  balance: 8_420.55,  color: "hsl(199 100% 40%)" },
  { id: "sav-01", bank: "Ally Bank",   name: "Emergency Fund",    last4: "9182", type: "savings",   balance: 14_800.00, color: "hsl(160 84% 39%)" },
  { id: "sav-02", bank: "Marcus",      name: "Travel Fund",       last4: "3310", type: "savings",   balance: 3_240.20,  color: "hsl(36 100% 57%)" },
  { id: "cc-01",  bank: "Amex",        name: "Gold Card",         last4: "1007", type: "credit",    balance: -1_842.30, limit: 15000, apr: 22.4, color: "hsl(48 96% 50%)" },
  { id: "cc-02",  bank: "Chase",       name: "Sapphire Preferred",last4: "7710", type: "credit",    balance: -684.90,   limit: 12000, apr: 24.9, color: "hsl(215 89% 47%)" },
  { id: "loan-01",bank: "SoFi",        name: "Auto Loan",         last4: "5521", type: "loan",      balance: -18_420.00, apr: 6.9, color: "hsl(340 82% 52%)" },
  { id: "inv-01", bank: "Fidelity",    name: "Brokerage",         last4: "8801", type: "investment", balance: 42_180.44, color: "hsl(268 83% 58%)" },
];

const seed = (i: number) => { const x = Math.sin(i * 9973.13) * 10000; return x - Math.floor(x); };

const MERCHANTS: { m: string; cat: Category; base: number; risk: number; sub?: boolean; reasons?: string[] }[] = [
  { m: "Whole Foods Market",  cat: "groceries",   base: -128.44, risk: 4 },
  { m: "Trader Joe's",        cat: "groceries",   base: -74.12,  risk: 4 },
  { m: "Uber Eats",           cat: "dining",      base: -34.80,  risk: 6 },
  { m: "DoorDash",            cat: "dining",      base: -42.15,  risk: 6 },
  { m: "Blue Bottle Coffee",  cat: "dining",      base: -8.50,   risk: 3 },
  { m: "Shell",               cat: "fuel",        base: -58.20,  risk: 4 },
  { m: "Chevron",             cat: "fuel",        base: -62.75,  risk: 4 },
  { m: "Amazon",              cat: "shopping",    base: -89.99,  risk: 8 },
  { m: "Target",              cat: "shopping",    base: -142.30, risk: 5 },
  { m: "Netflix",             cat: "subscription",base: -15.99,  risk: 3, sub: true },
  { m: "Spotify Family",      cat: "subscription",base: -16.99,  risk: 3, sub: true },
  { m: "Adobe Creative Cloud",cat: "subscription",base: -54.99,  risk: 4, sub: true },
  { m: "iCloud+ Storage",     cat: "subscription",base: -9.99,   risk: 3, sub: true },
  { m: "Disney+",             cat: "subscription",base: -13.99,  risk: 3, sub: true },
  { m: "The New York Times",  cat: "subscription",base: -17.00,  risk: 3, sub: true },
  { m: "PG&E Electric",       cat: "utilities",   base: -128.40, risk: 4 },
  { m: "Comcast Xfinity",     cat: "utilities",   base: -89.99,  risk: 4 },
  { m: "AT&T Wireless",       cat: "utilities",   base: -95.00,  risk: 4 },
  { m: "Landlord — Rent",     cat: "rent",        base: -2400.00,risk: 3 },
  { m: "Employer Payroll",    cat: "salary",      base: 4_820.55,risk: 2 },
  { m: "Freelance — Acme",    cat: "salary",      base: 1_450.00,risk: 4 },
  { m: "AMC Theatres",        cat: "entertainment",base: -32.50, risk: 4 },
  { m: "Steam Games",         cat: "entertainment",base: -59.99, risk: 5 },
  { m: "CVS Pharmacy",        cat: "health",      base: -42.30,  risk: 4 },
  { m: "24 Hour Fitness",     cat: "health",      base: -39.99,  risk: 3, sub: true },
  { m: "United Airlines",     cat: "travel",      base: -412.50, risk: 6 },
  { m: "Airbnb",              cat: "travel",      base: -286.00, risk: 6 },
  { m: "Coursera",            cat: "education",   base: -49.00,  risk: 4, sub: true },
  { m: "Vanguard — VTI",      cat: "investment",  base: -500.00, risk: 3 },
  { m: "Transfer → Savings",  cat: "transfer",    base: -400.00, risk: 2 },
  // Anomalies / duplicates for AI features
  { m: "Netflix Premium",     cat: "subscription",base: -22.99,  risk: 68, sub: true,
    reasons: ["Duplicate Netflix subscription detected", "You already pay $15.99 on the standard plan"] },
  { m: "Unknown — CryptoPay", cat: "other",       base: -320.00, risk: 88,
    reasons: ["New payee — no prior transactions", "Merchant flagged in fraud database", "Amount 4× your typical spend"] },
  { m: "Amazon (duplicate)",  cat: "shopping",    base: -89.99,  risk: 72,
    reasons: ["Same amount charged 2 minutes apart", "Possible duplicate payment"] },
];

export const TRANSACTIONS: Transaction[] = (() => {
  const out: Transaction[] = [];
  const today = new Date("2026-07-25T14:00:00Z");
  for (let i = 0; i < 80; i++) {
    const m = MERCHANTS[i % MERCHANTS.length];
    const acct = m.cat === "salary" ? ACCOUNTS[0]
              : m.cat === "investment" ? ACCOUNTS[6]
              : m.cat === "shopping" || m.cat === "travel" ? ACCOUNTS[3 + (i % 2)]
              : ACCOUNTS[i % 3];
    const jitter = m.cat === "salary" ? 0 : (seed(i) - 0.5) * 0.2;
    const amount = Math.round(m.base * (1 + jitter) * 100) / 100;
    const date = new Date(today.getTime() - i * 6 * 3600_000).toISOString();
    const reasons = m.reasons ?? (m.risk > 20
      ? ["Amount within normal range", "Vendor recognized"]
      : ["Recurring vendor", "Amount within 5% of 3-month average"]);
    out.push({
      id: `tx-${i.toString().padStart(3, "0")}`,
      date, accountId: acct.id, merchant: m.m, category: m.cat,
      amount, risk: m.risk, reasons,
      isNewPayee: m.risk > 60,
      isSubscription: m.sub,
    });
  }
  return out;
})();

// ---------- Bills ----------
export type Bill = { id: string; name: string; amount: number; dueDate: string; category: Category; autopay: boolean };
export const BILLS: Bill[] = [
  { id: "b1", name: "Rent",              amount: 2400.00, dueDate: "2026-08-01", category: "rent",         autopay: true },
  { id: "b2", name: "PG&E Electric",     amount: 128.40,  dueDate: "2026-07-28", category: "utilities",    autopay: true },
  { id: "b3", name: "Comcast Xfinity",   amount: 89.99,   dueDate: "2026-07-30", category: "utilities",    autopay: false },
  { id: "b4", name: "Amex Gold Card",    amount: 1842.30, dueDate: "2026-08-05", category: "other",        autopay: true },
  { id: "b5", name: "SoFi Auto Loan",    amount: 412.00,  dueDate: "2026-08-10", category: "other",        autopay: true },
  { id: "b6", name: "AT&T Wireless",     amount: 95.00,   dueDate: "2026-08-02", category: "utilities",    autopay: false },
];

// ---------- Savings Goals ----------
export type Goal = { id: string; name: string; target: number; saved: number; deadline: string; emoji: string };
export const GOALS: Goal[] = [
  { id: "g1", name: "Emergency Fund (6 mo)", target: 24000, saved: 14800, deadline: "2027-01-01", emoji: "🛡️" },
  { id: "g2", name: "Japan Trip",             target: 6500,  saved: 3240,  deadline: "2026-11-15", emoji: "🗾" },
  { id: "g3", name: "New MacBook Pro",        target: 3200,  saved: 1180,  deadline: "2026-10-01", emoji: "💻" },
  { id: "g4", name: "House Down Payment",     target: 80000, saved: 22400, deadline: "2028-06-01", emoji: "🏡" },
];

// ---------- Budgets ----------
export type Budget = { category: Category; monthly: number; icon: string };
export const BUDGETS: Budget[] = [
  { category: "groceries",    monthly: 600,  icon: "🛒" },
  { category: "dining",       monthly: 300,  icon: "🍽️" },
  { category: "fuel",         monthly: 250,  icon: "⛽" },
  { category: "shopping",     monthly: 400,  icon: "🛍️" },
  { category: "entertainment",monthly: 150,  icon: "🎬" },
  { category: "subscription", monthly: 150,  icon: "🔁" },
  { category: "utilities",    monthly: 350,  icon: "💡" },
  { category: "travel",       monthly: 500,  icon: "✈️" },
  { category: "health",       monthly: 200,  icon: "🩺" },
];

// ---------- Notifications ----------
export type Notification = { id: string; kind: "info" | "warn" | "success" | "danger"; title: string; body: string; time: string };
export const NOTIFICATIONS: Notification[] = [
  { id: "n1", kind: "danger",  title: "Suspicious transaction blocked", body: "$320 to Unknown — CryptoPay flagged and held for review.", time: "2 min ago" },
  { id: "n2", kind: "warn",    title: "Duplicate subscription found",   body: "You may be paying for Netflix twice ($15.99 + $22.99).", time: "1 hr ago" },
  { id: "n3", kind: "success", title: "Salary credited",                body: "$4,820.55 from Employer Payroll landed in Chase Checking.", time: "3 hr ago" },
  { id: "n4", kind: "info",    title: "Rent due in 6 days",             body: "Autopay is on. $2,400.00 will be sent to your landlord Aug 1.", time: "6 hr ago" },
  { id: "n5", kind: "warn",    title: "Dining 30% over budget",         body: "You've spent $390 of your $300 dining budget this month.", time: "1 day ago" },
  { id: "n6", kind: "success", title: "Goal milestone: Japan Trip",     body: "You reached 50% of your $6,500 goal — keep going!", time: "2 days ago" },
];

// ---------- Workflows & Rules ----------
export type Workflow = { id: string; name: string; trigger: string; action: string; enabled: boolean; runs: number };
export const WORKFLOWS: Workflow[] = [
  { id: "w1", name: "Round-up to savings",       trigger: "Every purchase",        action: "Move round-up cents to Ally Savings", enabled: true,  runs: 142 },
  { id: "w2", name: "Auto-pay bills",            trigger: "3 days before due date",action: "Pay from Chase Checking",              enabled: true,  runs: 22  },
  { id: "w3", name: "Salary auto-split",         trigger: "Salary credited",       action: "20% → Savings, 10% → Investments",     enabled: true,  runs: 12  },
  { id: "w4", name: "Weekend spending cap",      trigger: "Sat/Sun purchase > $80",action: "Notify + require confirmation",        enabled: false, runs: 0   },
  { id: "w5", name: "Weekly summary email",      trigger: "Every Sunday 9am",      action: "Email spending recap + goals",         enabled: true,  runs: 8   },
];

export type Rule = { id: string; when: string; then: string; enabled: boolean };
export const RULES: Rule[] = [
  { id: "r1", when: "Merchant contains 'Uber Eats' or 'DoorDash'", then: "Category = Dining", enabled: true },
  { id: "r2", when: "Amount > $500 and new payee",                  then: "Require 2FA confirmation", enabled: true },
  { id: "r3", when: "Category = Subscription and duplicate detected", then: "Alert + suggest cancel", enabled: true },
  { id: "r4", when: "Balance < $1,000",                             then: "Notify + pause discretionary autopay", enabled: false },
];

// ---------- Computations ----------
export const totalLiquidity = () =>
  ACCOUNTS.filter(a => a.type === "checking" || a.type === "savings").reduce((s, a) => s + a.balance, 0);

export const totalDebt = () =>
  Math.abs(ACCOUNTS.filter(a => a.type === "credit" || a.type === "loan").reduce((s, a) => s + a.balance, 0));

export const totalInvestments = () =>
  ACCOUNTS.filter(a => a.type === "investment").reduce((s, a) => s + a.balance, 0);

export const netWorth = () => totalLiquidity() + totalInvestments() - totalDebt();

export const monthlyIncome = () => {
  const inflows = TRANSACTIONS.filter(t => t.category === "salary");
  const total = inflows.reduce((s, t) => s + t.amount, 0);
  return Math.round((total / 20) * 30);
};

export const monthlyExpenses = () => {
  const out = TRANSACTIONS.filter(t => t.amount < 0 && t.category !== "transfer" && t.category !== "investment");
  const total = Math.abs(out.reduce((s, t) => s + t.amount, 0));
  return Math.round((total / 20) * 30);
};

export const monthlySavings = () => Math.max(0, monthlyIncome() - monthlyExpenses());
export const savingsRate = () => {
  const inc = monthlyIncome(); if (inc <= 0) return 0;
  return Math.round((monthlySavings() / inc) * 100);
};

export const spendByCategory = () => {
  const map = new Map<Category, number>();
  for (const t of TRANSACTIONS) {
    if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
    map.set(t.category, (map.get(t.category) ?? 0) + Math.abs(t.amount));
  }
  return [...map.entries()]
    .map(([category, amount]) => ({ category, amount: Math.round(amount) }))
    .sort((a, b) => b.amount - a.amount);
};

export const spendByMerchant = () => {
  const map = new Map<string, number>();
  for (const t of TRANSACTIONS) {
    if (t.amount >= 0) continue;
    map.set(t.merchant, (map.get(t.merchant) ?? 0) + Math.abs(t.amount));
  }
  return [...map.entries()]
    .map(([merchant, amount]) => ({ merchant, amount: Math.round(amount) }))
    .sort((a, b) => b.amount - a.amount);
};

export const dailySpending = () => {
  const map = new Map<string, number>();
  for (const t of TRANSACTIONS) {
    if (t.amount >= 0) continue;
    const day = t.date.slice(0, 10);
    map.set(day, (map.get(day) ?? 0) + Math.abs(t.amount));
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([day, amount]) => ({ day: day.slice(5), amount: Math.round(amount) }));
};

export const monthlyIncomeExpense = () => {
  const months = ["Feb", "Mar", "Apr", "May", "Jun", "Jul"];
  const baseInc = monthlyIncome();
  const baseExp = monthlyExpenses();
  return months.map((m, i) => ({
    month: m,
    income: Math.round(baseInc * (0.9 + seed(i) * 0.2)),
    expense: Math.round(baseExp * (0.85 + seed(i + 7) * 0.3)),
  }));
};

export const cashflowForecast = () => {
  const start = totalLiquidity();
  const monthlyNet = monthlyIncome() - monthlyExpenses();
  const rows: { m: string; actual: number | null; projected: number | null }[] = [];
  const past = ["Feb", "Mar", "Apr", "May", "Jun", "Jul"];
  const future = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"];
  for (let i = 0; i < past.length; i++) {
    const v = Math.round(start - monthlyNet * (past.length - 1 - i));
    rows.push({ m: past[i], actual: v, projected: i === past.length - 1 ? v : null });
  }
  for (let i = 1; i <= future.length; i++) {
    const noise = (seed(i + 3) - 0.5) * 400;
    const v = Math.round(start + monthlyNet * i + noise);
    rows.push({ m: future[i - 1], actual: null, projected: v });
  }
  return rows;
};

export const healthScore = () => {
  const sr = savingsRate();                              // 0-30
  const srScore = Math.min(30, sr * 1.2);
  const debtRatio = totalDebt() / Math.max(1, monthlyIncome() * 12);
  const debtScore = Math.max(0, 25 - debtRatio * 30);   // up to 25
  const emergencyMonths = ACCOUNTS.find(a => a.id === "sav-01")!.balance / Math.max(1, monthlyExpenses());
  const emScore = Math.min(25, emergencyMonths * 5);    // up to 25
  const flags = TRANSACTIONS.filter(t => t.risk >= 60).length;
  const riskScore = Math.max(0, 20 - flags * 3);        // up to 20
  return Math.round(srScore + debtScore + emScore + riskScore);
};

export const flaggedTransactions = () =>
  TRANSACTIONS.filter(t => t.risk >= 40).sort((a, b) => b.risk - a.risk);

export const subscriptions = () => {
  const seen = new Set<string>();
  const out: { merchant: string; amount: number; category: Category; risk: number }[] = [];
  for (const t of TRANSACTIONS) {
    if (!t.isSubscription || seen.has(t.merchant)) continue;
    seen.add(t.merchant);
    out.push({ merchant: t.merchant, amount: Math.abs(t.amount), category: t.category, risk: t.risk });
  }
  return out.sort((a, b) => b.amount - a.amount);
};

export const upcomingBills = () =>
  BILLS.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate));

export const weekendVsWeekday = () => {
  let we = 0, wd = 0;
  for (const t of TRANSACTIONS) {
    if (t.amount >= 0) continue;
    const d = new Date(t.date).getUTCDay();
    if (d === 0 || d === 6) we += Math.abs(t.amount); else wd += Math.abs(t.amount);
  }
  return { weekend: Math.round(we), weekday: Math.round(wd) };
};

export const anomalies = () =>
  TRANSACTIONS.filter(t => t.risk >= 60).map(t => ({
    ...t,
    label: t.risk >= 80 ? "Fraud risk" : t.risk >= 70 ? "Duplicate" : "Unusual",
  }));

export const riskLevel = (r: number): "safe" | "low" | "medium" | "high" =>
  r >= 70 ? "high" : r >= 40 ? "medium" : r >= 20 ? "low" : "safe";

export const currency = (n: number, opts: { compact?: boolean; sign?: boolean } = {}) => {
  const abs = Math.abs(n);
  const formatted = opts.compact
    ? new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(abs)
    : new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(abs);
  const sign = opts.sign ? (n < 0 ? "−" : "+") : n < 0 ? "−" : "";
  return `${sign}$${formatted}`;
};

export const categoryColor = (c: Category): string => ({
  groceries: "hsl(160 84% 39%)",
  dining: "hsl(24 95% 53%)",
  fuel: "hsl(48 96% 50%)",
  shopping: "hsl(215 89% 47%)",
  entertainment: "hsl(268 83% 58%)",
  utilities: "hsl(199 100% 40%)",
  rent: "hsl(340 82% 52%)",
  salary: "hsl(160 84% 39%)",
  transfer: "hsl(220 9% 46%)",
  subscription: "hsl(280 60% 50%)",
  health: "hsl(0 84% 60%)",
  travel: "hsl(190 90% 45%)",
  education: "hsl(45 93% 47%)",
  investment: "hsl(150 60% 40%)",
  other: "hsl(220 9% 46%)",
}[c]);
