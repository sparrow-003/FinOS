import type { AIResponse } from "@/lib/chat-engine";

// ---------------------------------------------------------------------------
// Tool definition types (OpenAI function-calling format)
// ---------------------------------------------------------------------------

export type ToolParam = {
  type: "string" | "number" | "boolean" | "object" | "array";
  description?: string;
  enum?: string[];
  properties?: Record<string, ToolParam>;
  items?: ToolParam;
  required?: string[];
};

export type ToolDefinition = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: {
      type: "object";
      properties: Record<string, ToolParam>;
      required?: string[];
    };
  };
};

export type ToolCall = {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
};

export type ToolHandler = (args: Record<string, unknown>) => Promise<string>;

// ---------------------------------------------------------------------------
// Tool registry
// ---------------------------------------------------------------------------

type ToolEntry = {
  definition: ToolDefinition;
  handler: ToolHandler;
};

const tools = new Map<string, ToolEntry>();

function def(
  name: string,
  description: string,
  params: Record<string, ToolParam>,
  required: string[] | undefined,
  handler: ToolHandler,
): ToolEntry {
  return {
    definition: {
      type: "function",
      function: { name, description, parameters: { type: "object", properties: params, required } },
    },
    handler,
  };
}

// ---------------------------------------------------------------------------
// String / currency helpers for tool output
// ---------------------------------------------------------------------------

function fmt(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function listify(items: string[]): string {
  if (items.length === 0) return "(none)";
  return items.map((s) => `  • ${s}`).join("\n");
}

// ---------------------------------------------------------------------------
// Argument validation — a tool call is model-generated input, so it is checked
// at this boundary before it can reach money or the database. Throwing here is
// caught by executeTool and comes back as a normal tool result.
// ---------------------------------------------------------------------------

function num(v: unknown, label: string, min: number, max: number): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) throw new Error(`${label} must be a number, got "${String(v)}"`);
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}, got ${n}`);
  return n;
}

function str(v: unknown, label: string, max = 120): string {
  const s = String(v ?? "").trim();
  if (!s) throw new Error(`${label} is required`);
  return s.slice(0, max);
}

/** Upper bound on a single agent-initiated payment. */
const MAX_PAYMENT = 25_000;

// ---------------------------------------------------------------------------
// READ tools — query the app's live data
// ---------------------------------------------------------------------------

// Answering one question can involve several read tools. Without this cache each
// of them made its own server round trip for the same snapshot, so a three-tool
// answer took three times as long as a one-tool answer for no benefit.
const SNAPSHOT_TTL_MS = 30_000;
let snapshotCache: { at: number; value: Awaited<ReturnType<typeof fetchSnapshot>> } | null = null;
let snapshotInFlight: ReturnType<typeof fetchSnapshot> | null = null;

async function fetchSnapshot() {
  const { getBankSnapshot } = await import("@/lib/live.functions");
  return getBankSnapshot();
}

async function loadSnapshot() {
  if (snapshotCache && Date.now() - snapshotCache.at < SNAPSHOT_TTL_MS) return snapshotCache.value;
  if (snapshotInFlight) return snapshotInFlight;

  snapshotInFlight = fetchSnapshot()
    .then((value) => {
      // Only cache success — an error should be retried, not remembered.
      if (value.ok) snapshotCache = { at: Date.now(), value };
      return value;
    })
    .finally(() => {
      snapshotInFlight = null;
    }) as ReturnType<typeof fetchSnapshot>;

  return snapshotInFlight;
}

/** Called by write tools so the next read reflects what just changed. */
function invalidateSnapshot(): void {
  snapshotCache = null;
}

tools.set("getAccounts", def(
  "getAccounts",
  "DEPRECATED — use getBalanceSnapshot instead which returns structured data ready for charts",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const data = snap.accounts.map((a: any) => ({
      name: a.name, type: a.type, balance: Math.round(a.balance), last4: a.last4, limit: a.limit ?? null,
    }));
    const totalLiquid = data.filter((a: any) => a.type === "checking" || a.type === "savings").reduce((s: number, a: any) => s + a.balance, 0);
    const totalDebt = Math.abs(data.filter((a: any) => a.type === "credit" || a.type === "loan").reduce((s: number, a: any) => s + a.balance, 0));
    const lines = data.map((a: any) => `${a.name} (••••${a.last4}) — ${a.type} — ${fmt(a.balance)}${a.limit ? ` / limit ${fmt(a.limit)}` : ""}`);
    return `You have ${data.length} account(s):\n${listify(lines)}\n\nDATA: ${JSON.stringify({ accounts: data, totalLiquid, totalDebt })}`;
  },
));

tools.set("getTransactions", def(
  "getTransactions",
  "Get recent transactions with optional filters for account, category, date range, or merchant search",
  {
    accountId: { type: "string", description: "Optional account ID to filter by" },
    category: { type: "string", description: "Optional category to filter by (groceries, dining, fuel, shopping, etc.)" },
    search: { type: "string", description: "Search term to match against merchant names" },
    days: { type: "number", description: "Number of recent days to fetch (default 30)" },
    limit: { type: "number", description: "Maximum transactions to return (default 20)" },
  },
  undefined,
  async (args) => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    let txs = snap.transactions;
    const daysAgo = (args.days as number) ?? 30;
    const cutoff = new Date(Date.now() - daysAgo * 86_400_000).toISOString();
    txs = txs.filter((t: any) => t.date >= cutoff);
    if (args.accountId) txs = txs.filter((t: any) => t.accountId === args.accountId);
    if (args.category) txs = txs.filter((t: any) => t.category === args.category);
    if (args.search) {
      const q = (args.search as string).toLowerCase();
      txs = txs.filter((t: any) => t.merchant.toLowerCase().includes(q));
    }
    const limit = (args.limit as number) ?? 20;
    txs = txs.slice(0, limit);
    if (txs.length === 0) return "No transactions found matching your criteria.";
    const lines = txs.map((t: any) =>
      `${t.date.slice(0, 10)} | ${t.merchant.padEnd(22)} | ${fmt(t.amount).padStart(10)} | ${t.category}${t.risk >= 60 ? " ⚠️" : ""}`
    );
    const txnData = txs.map((t: any) => ({
      date: t.date?.slice(0, 10), merchant: t.merchant, amount: Math.round(t.amount), category: t.category, risk: t.risk ?? 0,
    }));
    return `Found ${txs.length} transaction(s):\n${lines.join("\n")}\n\nDATA: ${JSON.stringify({ transactions: txnData, count: txs.length })}`;
  },
));

tools.set("getAnalytics", def(
  "getAnalytics",
  "Get a complete financial analytics summary including income, expenses, savings rate, net worth, and health score",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const { useLiveAnalytics } = await import("@/lib/data-service");
    // Compute analytics manually from snapshot data
    const { accounts, transactions } = snap;

    const liquidity = accounts.filter((a: any) => a.type === "checking" || a.type === "savings").reduce((s: number, a: any) => s + a.balance, 0);
    const debt = Math.abs(accounts.filter((a: any) => a.type === "credit" || a.type === "loan").reduce((s: number, a: any) => s + a.balance, 0));
    const investments = accounts.filter((a: any) => a.type === "investment").reduce((s: number, a: any) => s + a.balance, 0);
    const netWorth = liquidity + investments - debt;

    const inflows = transactions.filter((t: any) => t.category === "salary");
    const totalIn = inflows.reduce((s: number, t: any) => s + Math.abs(t.amount), 0);
    const outflows = transactions.filter((t: any) => t.amount < 0 && t.category !== "transfer" && t.category !== "investment");
    const totalOut = Math.abs(outflows.reduce((s: number, t: any) => s + t.amount, 0));
    const txCount = Math.max(1, transactions.length);

    const monthlyIncome = Math.round((totalIn / txCount) * 30);
    const monthlyExpenses = Math.round((totalOut / txCount) * 30);
    const monthlySavings = Math.max(0, monthlyIncome - monthlyExpenses);
    const savingsRate = monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;

    const srScore = Math.min(30, savingsRate * 1.2);
    const debtRatio = debt / Math.max(1, monthlyIncome * 12);
    const debtScore = Math.max(0, 25 - debtRatio * 30);
    const emMonths = liquidity / Math.max(1, monthlyExpenses);
    const emScore = Math.min(25, emMonths * 5);
    const flags = transactions.filter((t: any) => (t.risk ?? 0) >= 60).length;
    const riskScore = Math.max(0, 20 - flags * 3);
    const healthScore = Math.round(srScore + debtScore + emScore + riskScore);

    const text = [
      `**Financial Summary**`,
      ``,
      `Net Worth: ${fmt(netWorth)} (Liquidity: ${fmt(liquidity)}, Debt: ${fmt(debt)}, Investments: ${fmt(investments)})`,
      `Monthly Income: ${fmt(monthlyIncome)}`,
      `Monthly Expenses: ${fmt(monthlyExpenses)}`,
      `Monthly Savings: ${fmt(monthlySavings)} (${savingsRate}% rate)`,
      `Health Score: ${healthScore}/100`,
      `Flagged Transactions: ${flags}`,
    ].join("\n");
    const data = {
      netWorth: { total: Math.round(netWorth), liquidity: Math.round(liquidity), debt: Math.round(debt), investments: Math.round(investments) },
      monthly: { income: Math.round(monthlyIncome), expenses: Math.round(monthlyExpenses), savings: Math.round(monthlySavings), savingsRate },
      healthScore: Math.min(100, Math.max(0, healthScore)),
      flaggedCount: flags,
    };
    return `${text}\n\nDATA: ${JSON.stringify(data)}`;
  },
));

tools.set("getBudgets", def(
  "getBudgets",
  "Get all spending budgets by category with monthly limits and current spending",
  {},
  undefined,
  async () => {
    try {
      const { listBudgets } = await import("@/lib/budgets.functions");
      const budgets: any[] = await listBudgets() as any;
      if (!budgets || budgets.length === 0) return "No budgets set up yet.";
      const snap = await loadSnapshot();
      const catMap = new Map<string, number>();
      if (snap.ok) {
        for (const t of snap.transactions) {
          if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
          catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
        }
      }
      const lines = budgets.map((b: any) => `${b.category}: ${fmt(b.monthly)}/month`);
      const data = budgets.map((b: any) => ({ category: b.category, limit: Math.round(b.monthly), spent: Math.round(catMap.get(b.category) ?? 0) }));
      return `Budgets:\n${listify(lines)}\n\nDATA: ${JSON.stringify({ budgets: data })}`;
    } catch {
      return "Unable to fetch budgets.";
    }
  },
));

tools.set("getGoals", def(
  "getGoals",
  "Get all savings goals with progress, target amounts, and deadlines",
  {},
  undefined,
  async () => {
    try {
      const { listGoals } = await import("@/lib/goals.functions");
      const goals: any[] = await listGoals() as any;
      if (!goals || goals.length === 0) return "No savings goals set up yet.\n\nDATA: " + JSON.stringify({ goals: [], count: 0 });
      const lines = goals.map((g: any) => {
        const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
        return `${g.name} — ${fmt(g.saved)} / ${fmt(g.target)} (${pct}%) — due ${g.deadline?.slice(0, 10) ?? "N/A"}`;
      });
      const goalData = goals.map((g: any) => ({
        name: g.name, saved: Math.round(g.saved), target: Math.round(g.target),
        progress: g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0,
        deadline: g.deadline?.slice(0, 10) ?? null,
      }));
      return `Savings Goals:\n${listify(lines)}\n\nDATA: ${JSON.stringify({ goals: goalData, count: goals.length })}`;
    } catch {
      return "Unable to fetch goals.";
    }
  },
));

tools.set("getWorkflows", def(
  "getWorkflows",
  "Get all automation workflows with their trigger, action, and status",
  {},
  undefined,
  async () => {
    try {
      const { listWorkflows } = await import("@/lib/workflows.functions");
      const workflows: any[] = await listWorkflows() as any;
      if (!workflows || workflows.length === 0) return "No workflows configured.";
      const lines = workflows.map((w: any) =>
        `${w.name}: "${w.trigger}" → "${w.action}" [${w.enabled ? "ON" : "OFF"}] (${w.runs} runs)`
      );
      return `Automation Workflows:\n${listify(lines)}`;
    } catch {
      return "Unable to fetch workflows.";
    }
  },
));

tools.set("getRules", def(
  "getRules",
  "Get all transaction categorization and alert rules",
  {},
  undefined,
  async () => {
    try {
      const { listRules } = await import("@/lib/workflows.functions");
      const rules: any[] = await listRules() as any;
      if (!rules || rules.length === 0) return "No rules configured.";
      const lines = rules.map((r: any) =>
        `IF "${r.when}" THEN "${r.then}" [${r.enabled ? "ON" : "OFF"}]`
      );
      return `Rules:\n${listify(lines)}`;
    } catch {
      return "Unable to fetch rules.";
    }
  },
));

tools.set("getFraudAlerts", def(
  "getFraudAlerts",
  "Get flagged transactions and fraud alerts with risk levels",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const flagged = snap.transactions.filter((t: any) => (t.risk ?? 0) >= 40);
    if (flagged.length === 0) return "No fraud alerts or flagged transactions.\n\nDATA: " + JSON.stringify({ alerts: [], count: 0 });
    const lines = flagged.map((t: any) =>
      `${t.merchant} — ${fmt(t.amount)} — risk ${t.risk}% — ${(t.reasons ?? []).join("; ")}`
    );
    const alertData = flagged.map((t: any) => ({
      merchant: t.merchant, amount: Math.round(t.amount), risk: t.risk, reasons: t.reasons ?? [],
    }));
    return `Flagged Transactions (${flagged.length}):\n${listify(lines)}\n\nDATA: ${JSON.stringify({ alerts: alertData, count: flagged.length })}`;
  },
));

tools.set("getNotifications", def(
  "getNotifications",
  "Get recent alerts and notifications about your account activity",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const { accounts, transactions } = snap;
    const out: string[] = [];
    for (const t of transactions.filter((t: any) => (t.risk ?? 0) >= 60).slice(0, 5)) {
      out.push(`⚠️ ${t.risk}% risk — ${t.merchant}: ${fmt(t.amount)}`);
    }
    for (const a of accounts.filter((a: any) => (a.type === "checking" || a.type === "savings") && a.balance < 100)) {
      out.push(`🔴 Low balance — ${a.name}: ${fmt(a.balance)}`);
    }
    const subs = new Set<string>();
    for (const t of transactions) if (t.isSubscription) subs.add(t.merchant);
    for (const s of [...subs].slice(0, 5)) {
      out.push(`🔁 Subscription detected: ${s}`);
    }
    const notifData = out.map((n: string) => ({ message: n }));
    return out.length
      ? `Notifications:\n${listify(out)}\n\nDATA: ${JSON.stringify({ notifications: notifData, count: out.length })}`
      : "No new notifications.\n\nDATA: " + JSON.stringify({ notifications: [], count: 0 });
  },
));

tools.set("getSpendByCategory", def(
  "getSpendByCategory",
  "DEPRECATED — use getSpendingBreakdown instead which returns structured data ready for charts",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const catMap = new Map<string, number>();
    for (const t of snap.transactions) {
      if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
      catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
    }
    const sorted = [...catMap.entries()].sort((a, b) => b[1] - a[1]);
    const total = sorted.reduce((s, [_, a]) => s + a, 0);
    const lines = sorted.map(([cat, amt]) => `${cat}: ${fmt(amt)}`);
    const data = sorted.map(([category, amount]) => ({ category, amount: Math.round(amount) }));
    return `Spending by Category:\n${listify(lines)}\nTotal: ${fmt(total)}\n\nDATA: ${JSON.stringify({ categories: data, total: Math.round(total) })}`;
  },
));

tools.set("getCashflowForecast", def(
  "getCashflowForecast",
  "Get projected cashflow forecast showing future balance trends",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const { accounts, transactions } = snap;
    const liquidity = accounts.filter((a: any) => a.type === "checking" || a.type === "savings").reduce((s: number, a: any) => s + a.balance, 0);
    const inflows = transactions.filter((t: any) => t.category === "salary");
    const totalIn = inflows.reduce((s: number, t: any) => s + Math.abs(t.amount), 0);
    const outflows = transactions.filter((t: any) => t.amount < 0 && t.category !== "transfer" && t.category !== "investment");
    const totalOut = Math.abs(outflows.reduce((s: number, t: any) => s + t.amount, 0));
    const txCount = Math.max(1, transactions.length);
    const monthlyNet = Math.round((totalIn / txCount) * 30) - Math.round((totalOut / txCount) * 30);
    const months = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"];
    const lines = months.map((m, i) => `${m}: ${fmt(Math.round(liquidity + monthlyNet * (i + 1)))}`);
    const forecastData = months.map((m, i) => ({ month: m, balance: Math.round(liquidity + monthlyNet * (i + 1)) }));
    return `Cashflow Forecast (current: ${fmt(liquidity)}):\n${listify(lines)}\n\nDATA: ${JSON.stringify({ currentBalance: Math.round(liquidity), monthlyNet: Math.round(monthlyNet), forecast: forecastData })}`;
  },
));

tools.set("getSpendingBreakdown", def(
  "getSpendingBreakdown",
  "Get a structured breakdown of spending by category with exact dollar amounts — use this when the user asks about spending, where their money went, or category breakdowns. The data is ready to use in charts.",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const catMap = new Map<string, number>();
    for (const t of snap.transactions) {
      if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
      catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
    }
    const sorted = [...catMap.entries()].sort((a, b) => b[1] - a[1]);
    const total = sorted.reduce((s, [_, a]) => s + a, 0);
    const data = sorted.map(([category, amount]) => ({ category, amount: Math.round(amount) }));
    return `DATA: ${JSON.stringify({ categories: data, total: Math.round(total) })}`;
  },
));

tools.set("getBalanceSnapshot", def(
  "getBalanceSnapshot",
  "Get a structured snapshot of all account balances with names, types, and amounts — use this when the user asks about their balance, how much money they have, or account overview. Ready for chart rendering.",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const data = snap.accounts.map((a: any) => ({
      name: a.name,
      type: a.type,
      balance: a.balance,
      last4: a.last4,
      limit: a.limit ?? null,
    }));
    const totalLiquid = data.filter((a: any) => a.type === "checking" || a.type === "savings").reduce((s: number, a: any) => s + a.balance, 0);
    const totalDebt = Math.abs(data.filter((a: any) => a.type === "credit" || a.type === "loan").reduce((s: number, a: any) => s + a.balance, 0));
    return `DATA: ${JSON.stringify({ accounts: data, totalLiquid: Math.round(totalLiquid), totalDebt: Math.round(totalDebt) })}`;
  },
));

tools.set("getMonthlyTrend", def(
  "getMonthlyTrend",
  "Get structured monthly income vs expense trend data — use when the user asks about trends, comparisons, cashflow over time, or how their finances are changing month to month. Ready for area/line charts.",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const { transactions } = snap;
    const monthlyMap = new Map<string, { income: number; expense: number }>();
    for (const t of transactions) {
      const month = t.date?.slice(0, 7);
      if (!month) continue;
      if (!monthlyMap.has(month)) monthlyMap.set(month, { income: 0, expense: 0 });
      const entry = monthlyMap.get(month)!;
      if (t.amount > 0 && t.category === "salary") entry.income += t.amount;
      else if (t.amount < 0 && t.category !== "transfer" && t.category !== "investment") entry.expense += Math.abs(t.amount);
    }
    const sorted = [...monthlyMap.entries()].sort(([a], [b]) => a.localeCompare(b));
    const data = sorted.map(([month, v]) => ({ month, income: Math.round(v.income), expense: Math.round(v.expense) }));
    return `DATA: ${JSON.stringify({ months: data })}`;
  },
));

tools.set("getBudgetComparison", def(
  "getBudgetComparison",
  "Get structured budget vs actual spending comparison data — use when the user asks about budgets, overspending, or how their spending compares to limits. Ready for bar charts with two series.",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const catMap = new Map<string, number>();
    for (const t of snap.transactions) {
      if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
      catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
    }
    let budgets: any[] = [];
    try {
      const { listBudgets } = await import("@/lib/budgets.functions");
      budgets = (await listBudgets()) as any[];
    } catch {}
    const budgetMap = new Map(budgets.map((b: any) => [b.category, b.monthly]));
    const allCats = new Set([...catMap.keys(), ...budgetMap.keys()]);
    const data = [...allCats].map(cat => ({
      category: cat,
      budget: Math.round(budgetMap.get(cat) ?? 0),
      spent: Math.round(catMap.get(cat) ?? 0),
    })).sort((a, b) => b.spent - a.spent);
    return `DATA: ${JSON.stringify({ categories: data })}`;
  },
));

tools.set("getFinancialDashboard", def(
  "getFinancialDashboard",
  "Get ALL financial data at once for a comprehensive dashboard view — spending breakdown, account balances, monthly trends, and budget comparison. Use this when the user asks for a full overview or dashboard. Returns everything needed for a multi-chart dashboard response in one call.",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const { accounts, transactions } = snap;

    // Category breakdown
    const catMap = new Map<string, number>();
    for (const t of transactions) {
      if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
      catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
    }
    const sortedCats = [...catMap.entries()].sort((a, b) => b[1] - a[1]);
    const totalSpent = sortedCats.reduce((s, [_, a]) => s + a, 0);

    // Monthly trend
    const monthlyMap = new Map<string, { income: number; expense: number }>();
    for (const t of transactions) {
      const month = t.date?.slice(0, 7);
      if (!month) continue;
      if (!monthlyMap.has(month)) monthlyMap.set(month, { income: 0, expense: 0 });
      const entry = monthlyMap.get(month)!;
      if (t.amount > 0 && t.category === "salary") entry.income += t.amount;
      else if (t.amount < 0 && t.category !== "transfer" && t.category !== "investment") entry.expense += Math.abs(t.amount);
    }
    const sortedMonths = [...monthlyMap.entries()].sort(([a], [b]) => a.localeCompare(b));

    // Budget comparison
    let budgets: any[] = [];
    try {
      const { listBudgets } = await import("@/lib/budgets.functions");
      budgets = (await listBudgets()) as any[];
    } catch {}
    const budgetMap = new Map(budgets.map((b: any) => [b.category, b.monthly]));
    const allCats = new Set([...catMap.keys(), ...budgetMap.keys()]);
    const budgetData = [...allCats].map(cat => ({
      category: cat,
      budget: Math.round(budgetMap.get(cat) ?? 0),
      spent: Math.round(catMap.get(cat) ?? 0),
    })).sort((a, b) => b.spent - a.spent);

    // Account summary
    const accountData = accounts.map((a: any) => ({
      name: a.name,
      type: a.type,
      balance: Math.round(a.balance),
      last4: a.last4,
    }));
    const totalLiquid = accountData.filter((a: any) => a.type === "checking" || a.type === "savings").reduce((s: number, a: any) => s + a.balance, 0);
    const totalDebt = Math.abs(accountData.filter((a: any) => a.type === "credit" || a.type === "loan").reduce((s: number, a: any) => s + a.balance, 0));

    const data = {
      spending: { categories: sortedCats.map(([category, amount]) => ({ category, amount: Math.round(amount) })), total: Math.round(totalSpent) },
      balances: { accounts: accountData, totalLiquid: Math.round(totalLiquid), totalDebt: Math.round(totalDebt) },
      trends: { months: sortedMonths.map(([month, v]) => ({ month, income: Math.round(v.income), expense: Math.round(v.expense) })) },
      budgets: { categories: budgetData },
    };
    return `DATA: ${JSON.stringify(data)}`;
  },
));

tools.set("getPreferences", def(
  "getPreferences",
  "Get current user preferences and settings",
  {},
  undefined,
  async () => {
    const { getPrefs } = await import("@/lib/prefs");
    const p = getPrefs();
    return [
      `**Current Preferences**`,
      `Currency: ${p.currency}`,
      `Theme: ${p.theme}`,
      `Language: ${p.language}`,
      `Push Notifications: ${p.pushNotifications ? "ON" : "OFF"}`,
      `Email Digests: ${p.emailDigests ? "ON" : "OFF"}`,
      `Two-Factor Auth: ${p.twoFactor ? "ON" : "OFF"}`,
    ].join("\n");
  },
));

// ---------------------------------------------------------------------------
// WRITE tools — perform actions in the app
// ---------------------------------------------------------------------------



tools.set("createGoal", def(
  "createGoal",
  "Create a new savings goal",
  {
    name: { type: "string", description: "Goal name" },
    target: { type: "number", description: "Target amount in dollars" },
    deadline: { type: "string", description: "Deadline date (YYYY-MM-DD)" },
    emoji: { type: "string", description: "Emoji icon (optional)" },
  },
  ["name", "target", "deadline"],
  async (args) => {
    const name = str(args.name, "name", 60);
    const target = num(args.target, "target", 1, 10_000_000);
    const deadline = str(args.deadline, "deadline", 30);
    try {
      const { createGoal } = await import("@/lib/goals.functions");
      await createGoal({ data: { name, emoji: (args.emoji as string) ?? "🎯", target, deadline } });
      return `✅ Goal created: "${name}" — target ${fmt(target)}, due ${deadline}`;
    } catch (e: any) {
      return `❌ Failed to create goal: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("updateGoal", def(
  "updateGoal",
  "Update an existing savings goal's name, target, or saved amount",
  {
    id: { type: "string", description: "Goal ID" },
    name: { type: "string", description: "New goal name (optional)" },
    target: { type: "number", description: "New target amount (optional)" },
    saved: { type: "number", description: "New saved amount (optional)" },
    deadline: { type: "string", description: "New deadline (optional)" },
  },
  ["id"],
  async (args) => {
    try {
      const { updateGoal } = await import("@/lib/goals.functions");
      await updateGoal({ data: args as any });
      return `✅ Goal updated`;
    } catch (e: any) {
      return `❌ Failed to update goal: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("contributeToGoal", def(
  "contributeToGoal",
  "Contribute money to a savings goal, increasing its saved amount",
  {
    id: { type: "string", description: "Goal ID" },
    amount: { type: "number", description: "Amount to contribute in dollars" },
  },
  ["id", "amount"],
  async (args) => {
    const amount = num(args.amount, "amount", 0.01, MAX_PAYMENT);
    try {
      const { contributeToGoal } = await import("@/lib/goals.functions");
      await contributeToGoal({ data: { id: str(args.id, "id"), amount } });
      return `✅ Contributed ${fmt(amount)} to goal`;
    } catch (e: any) {
      return `❌ Failed to contribute: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("deleteGoal", def(
  "deleteGoal",
  "Delete a savings goal",
  {
    id: { type: "string", description: "Goal ID to delete" },
  },
  ["id"],
  async (args) => {
    try {
      const { deleteGoal } = await import("@/lib/goals.functions");
      await deleteGoal({ data: { id: args.id as string } });
      return `✅ Goal deleted`;
    } catch (e: any) {
      return `❌ Failed to delete goal: ${e?.message ?? "Unknown error"}`;
    }
  },
));

// The structured shapes the model must produce. Kept as literals here so the
// tool schema and the engine can't drift apart — both read schema.ts.
const CONDITION_PARAM: ToolParam = {
  type: "array",
  description: "Conditions to match. Omit or leave empty to match everything.",
  items: {
    type: "object",
    properties: {
      field: { type: "string", description: "What to look at", enum: ["amount", "merchant", "category", "risk", "account", "dayOfWeek", "hour", "isSubscription", "isIncome"] },
      op: { type: "string", description: "How to compare", enum: ["gt", "gte", "lt", "lte", "eq", "neq", "contains", "startsWith", "between", "isTrue", "isFalse"] },
      value: { type: "string", description: "Value to compare against; omit for isTrue/isFalse" },
      value2: { type: "string", description: "Upper bound, only for 'between'" },
    },
    required: ["field", "op"],
  },
};

const ACTION_PARAM: ToolParam = {
  type: "array",
  description: "What to do when it matches. Call getAutomationCatalog first if unsure which parameters each action needs.",
  items: {
    type: "object",
    properties: {
      type: { type: "string", description: "Action to run", enum: ["categorize", "tag", "alert", "flagForReview", "requireApproval", "block", "roundUpToGoal", "transferToGoal", "transferPercentToGoal", "setBudget", "adjustBudget", "notify"] },
      params: { type: "object", description: "Parameters for the action, e.g. { \"goal\": \"Holiday\", \"percent\": 10 }" },
    },
    required: ["type"],
  },
};

const LOGIC_PARAM: ToolParam = { type: "string", description: "Combine conditions with and/or (default and)", enum: ["and", "or"] };

/** Normalises the loose JSON a model produces into engine-shaped values. */
function toConditions(raw: unknown): any[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((c: any) => ({
    field: String(c?.field ?? ""),
    op: String(c?.op ?? ""),
    ...(c?.value !== undefined && c?.value !== "" ? { value: c.value } : {}),
    ...(c?.value2 !== undefined && c?.value2 !== "" ? { value2: c.value2 } : {}),
  }));
}

function toActions(raw: unknown): any[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((a: any) => ({
    type: String(a?.type ?? ""),
    params: a?.params && typeof a.params === "object" ? a.params : {},
  }));
}

tools.set("getAutomationCatalog", def(
  "getAutomationCatalog",
  "List every trigger, condition field, operator and action the automation engine supports, with the parameters each one takes. Call this before building a rule or workflow so the config you send is valid.",
  {},
  undefined,
  async () => {
    const { FIELDS, OPERATORS, ACTIONS, TRIGGERS } = await import("@/lib/automation/schema");
    return `DATA: ${JSON.stringify({
      triggers: TRIGGERS.map((t) => ({ type: t.key, label: t.label, when: t.description, params: t.params.map((p) => ({ key: p.key, kind: p.kind, required: !!p.required, default: p.default })) })),
      conditionFields: FIELDS.map((f) => ({ field: f.key, label: f.label, kind: f.kind, operators: f.operators, hint: f.hint })),
      operators: Object.entries(OPERATORS).map(([key, o]) => ({ op: key, label: o.label, values: o.arity })),
      actions: ACTIONS.map((a) => ({ type: a.key, label: a.label, does: a.description, params: a.params.map((p) => ({ key: p.key, kind: p.kind, required: !!p.required, min: p.min, max: p.max, default: p.default })) })),
    })}`;
  },
));

tools.set("previewRule", def(
  "previewRule",
  "Dry-run a rule against the user's real transactions WITHOUT saving it — returns how many match, the total money involved, sample transactions and the effects. Always preview before createRule so you can tell the user what it will catch.",
  { conditions: CONDITION_PARAM, logic: LOGIC_PARAM, actions: ACTION_PARAM },
  ["conditions", "actions"],
  async (args) => {
    const config = { conditions: toConditions(args.conditions), logic: (args.logic as any) ?? "and", actions: toActions(args.actions) };
    const { validateConfig } = await import("@/lib/automation/schema");
    const errors = validateConfig(config as any);
    if (errors.length) return `❌ That rule isn't valid: ${errors.join("; ")}`;
    try {
      const { previewRule } = await import("@/lib/workflows.functions");
      const result: any = await previewRule({ data: { config: config as any } });
      return `DATA: ${JSON.stringify(result)}`;
    } catch (e: any) {
      return `❌ Preview failed: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("createRule", def(
  "createRule",
  "Create a rule that runs on every transaction. Build it from structured conditions and actions — call getAutomationCatalog for the vocabulary and previewRule to check what it catches first.",
  { conditions: CONDITION_PARAM, logic: LOGIC_PARAM, actions: ACTION_PARAM },
  ["conditions", "actions"],
  async (args) => {
    const config = { conditions: toConditions(args.conditions), logic: (args.logic as any) ?? "and", actions: toActions(args.actions) };
    const { validateConfig, describeRule } = await import("@/lib/automation/schema");
    const errors = validateConfig(config as any);
    if (errors.length) return `❌ That rule isn't valid: ${errors.join("; ")}`;
    const { when, then } = describeRule(config as any);
    try {
      const { createRule } = await import("@/lib/workflows.functions");
      await createRule({ data: { when, then, config: config as any } });
      return `✅ Rule created and live: IF ${when} THEN ${then}`;
    } catch (e: any) {
      return `❌ Failed to create rule: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("toggleRule", def(
  "toggleRule",
  "Enable or disable a rule",
  {
    id: { type: "string", description: "Rule ID" },
    enabled: { type: "boolean", description: "Whether the rule should be enabled" },
  },
  ["id", "enabled"],
  async (args) => {
    try {
      const { toggleRule } = await import("@/lib/workflows.functions");
      await toggleRule({ data: { id: args.id as string, enabled: args.enabled as boolean } });
      return `✅ Rule ${args.enabled ? "enabled" : "disabled"}`;
    } catch (e: any) {
      return `❌ Failed to toggle rule: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("deleteRule", def(
  "deleteRule",
  "Delete a rule permanently",
  {
    id: { type: "string", description: "Rule ID to delete" },
  },
  ["id"],
  async (args) => {
    try {
      const { deleteRule } = await import("@/lib/workflows.functions");
      await deleteRule({ data: { id: args.id as string } });
      return `✅ Rule deleted`;
    } catch (e: any) {
      return `❌ Failed to delete rule: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("createWorkflow", def(
  "createWorkflow",
  "Create an automation workflow: a trigger that fires it, optional conditions that narrow it, and actions it performs. Call getAutomationCatalog for the available triggers and actions first.",
  {
    name: { type: "string", description: "Workflow name" },
    trigger: {
      type: "object",
      description: "What fires it, e.g. { \"type\": \"incomeReceived\" } or { \"type\": \"transactionOver\", \"params\": { \"amount\": 200 } }",
      properties: {
        type: { type: "string", description: "Trigger type", enum: ["everyTransaction", "transactionOver", "categorySpendOver", "budgetExceeded", "lowBalance", "riskOver", "incomeReceived", "monthlyOn", "weeklyOn", "manual"] },
        params: { type: "object", description: "Trigger parameters" },
      },
      required: ["type"],
    },
    conditions: CONDITION_PARAM,
    logic: LOGIC_PARAM,
    actions: ACTION_PARAM,
  },
  ["name", "trigger", "actions"],
  async (args) => {
    const name = str(args.name, "name", 60);
    const rawTrigger = (args.trigger ?? {}) as any;
    const config = {
      trigger: { type: String(rawTrigger?.type ?? "manual"), params: rawTrigger?.params && typeof rawTrigger.params === "object" ? rawTrigger.params : {} },
      conditions: toConditions(args.conditions),
      logic: (args.logic as any) ?? "and",
      actions: toActions(args.actions),
    };
    const { validateConfig, describeWorkflow } = await import("@/lib/automation/schema");
    const errors = validateConfig(config as any);
    if (errors.length) return `❌ That workflow isn't valid: ${errors.join("; ")}`;
    const described = describeWorkflow(config as any);
    try {
      const { createWorkflow } = await import("@/lib/workflows.functions");
      await createWorkflow({ data: { name, trigger: described.trigger, action: described.action, config: config as any } });
      return `✅ Workflow "${name}" created and armed — fires when ${described.trigger}, then will ${described.action}`;
    } catch (e: any) {
      return `❌ Failed to create workflow: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("toggleWorkflow", def(
  "toggleWorkflow",
  "Enable or disable a workflow",
  {
    id: { type: "string", description: "Workflow ID" },
    enabled: { type: "boolean", description: "Whether the workflow should be enabled" },
  },
  ["id", "enabled"],
  async (args) => {
    try {
      const { toggleWorkflow } = await import("@/lib/workflows.functions");
      await toggleWorkflow({ data: { id: args.id as string, enabled: args.enabled as boolean } });
      return `✅ Workflow ${args.enabled ? "enabled" : "disabled"}`;
    } catch (e: any) {
      return `❌ Failed to toggle workflow: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("runWorkflow", def(
  "runWorkflow",
  "Run a workflow now against live data. Use dryRun first to show the user what it would do — a dry run writes nothing.",
  {
    id: { type: "string", description: "Workflow ID to run" },
    dryRun: { type: "boolean", description: "Preview only, change nothing (default false)" },
  },
  ["id"],
  async (args) => {
    try {
      const { runWorkflow } = await import("@/lib/workflows.functions");
      const r: any = await runWorkflow({ data: { id: str(args.id, "id"), dryRun: !!args.dryRun } });
      if (!r.fired) return `The workflow did not fire — ${r.reason}. Nothing was changed.`;
      const head = r.dryRun ? `Dry run (nothing was changed)` : `Ran`;
      return `${head}: ${r.reason}. Matched ${r.matched} transaction(s).\n\nDATA: ${JSON.stringify(r)}`;
    } catch (e: any) {
      return `❌ Failed to run workflow: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("deleteWorkflow", def(
  "deleteWorkflow",
  "Delete a workflow permanently",
  {
    id: { type: "string", description: "Workflow ID to delete" },
  },
  ["id"],
  async (args) => {
    try {
      const { deleteWorkflow } = await import("@/lib/workflows.functions");
      await deleteWorkflow({ data: { id: args.id as string } });
      return `✅ Workflow deleted`;
    } catch (e: any) {
      return `❌ Failed to delete workflow: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("makePayment", def(
  "makePayment",
  "Create and process a payment to a recipient",
  {
    recipient: { type: "string", description: "Recipient name" },
    amount: { type: "number", description: "Payment amount in dollars" },
    reference: { type: "string", description: "Optional payment reference/memo" },
    frequency: { type: "string", description: "Payment frequency (One-time, Daily, Weekly, Monthly, Quarterly, Yearly)", enum: ["One-time", "Daily", "Weekly", "Monthly", "Quarterly", "Yearly"] },
  },
  ["recipient", "amount"],
  async (args) => {
    const recipient = str(args.recipient, "recipient", 80);
    const amount = num(args.amount, "amount", 0.01, MAX_PAYMENT);
    try {
      const { createPayment } = await import("@/lib/payments.functions");
      await createPayment({ data: { recipient, amount, reference: String(args.reference ?? "").slice(0, 140), frequency: (args.frequency as string) ?? "One-time" } });
      return `✅ Payment created: ${fmt(amount)} to ${recipient}`;
    } catch (e: any) {
      return `❌ Failed to create payment: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("updatePreferences", def(
  "updatePreferences",
  "Update user preferences and settings (theme, notifications, currency, etc.)",
  {
    theme: { type: "string", description: "Theme (light, dark, system)", enum: ["light", "dark", "system"] },
    currency: { type: "string", description: "Currency (USD, EUR, GBP, INR)", enum: ["USD", "EUR", "GBP", "INR"] },
    pushNotifications: { type: "boolean", description: "Enable push notifications" },
    emailDigests: { type: "boolean", description: "Enable email digests" },
  },
  undefined,
  async (args) => {
    try {
      const { setPref } = await import("@/lib/prefs");
      for (const [key, value] of Object.entries(args)) {
        setPref(key as any, value as any);
      }
      return `✅ Preferences updated`;
    } catch (e: any) {
      return `❌ Failed to update preferences: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("dismissNotification", def(
  "dismissNotification",
  "Dismiss or mark a notification as read",
  {
    id: { type: "string", description: "Notification ID to dismiss" },
  },
  ["id"],
  async (args) => {
    try {
      const { setPref } = await import("@/lib/prefs");
      const { getPrefs } = await import("@/lib/prefs");
      const dismissed = new Set(getPrefs().dismissedNotifications);
      dismissed.add(args.id as string);
      setPref("dismissedNotifications", [...dismissed]);
      return `✅ Notification dismissed`;
    } catch (e: any) {
      return `❌ Failed to dismiss notification: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("setBudget", def(
  "setBudget",
  "Create a budget for a category, or change an existing one's monthly limit. Use this when the user asks to set, raise, lower, or add a budget.",
  {
    category: { type: "string", description: "Spending category (groceries, dining, fuel, shopping, ...)" },
    monthly: { type: "number", description: "Monthly limit in dollars" },
    icon: { type: "string", description: "Emoji icon (optional)" },
  },
  ["category", "monthly"],
  async (args) => {
    const category = str(args.category, "category", 40);
    const monthly = num(args.monthly, "monthly", 0, 1_000_000);
    try {
      const { upsertBudget } = await import("@/lib/budgets.functions");
      await upsertBudget({ data: { category, monthly, icon: (args.icon as string) ?? undefined } });
      return `✅ Budget set: ${category} — ${fmt(monthly)}/month`;
    } catch (e: any) {
      return `❌ Failed to set budget: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("deleteBudget", def(
  "deleteBudget",
  "Remove the budget for a category",
  { category: { type: "string", description: "Category whose budget should be removed" } },
  ["category"],
  async (args) => {
    const category = str(args.category, "category", 40);
    try {
      const { deleteBudget } = await import("@/lib/budgets.functions");
      await deleteBudget({ data: { category } });
      return `✅ Budget removed for ${category}`;
    } catch (e: any) {
      return `❌ Failed to remove budget: ${e?.message ?? "Unknown error"}`;
    }
  },
));

tools.set("predictSpending", def(
  "predictSpending",
  "Forecast future spending with the ML predictor (Holt-Winters + regression + seasonality). Returns per-category predictions with confidence, trend direction, volatility and a dated forecast series with upper/lower bounds. Use this for any 'will I', 'predict', 'forecast', 'next month' question — it is far more accurate than extrapolating the numbers yourself.",
  { days: { type: "number", description: "How many days ahead to forecast (default 30, max 180)" } },
  undefined,
  async (args) => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const days = Math.round(num(args.days ?? 30, "days", 1, 180));

    const { predictCategorySpending, predictNextValue, buildMonthlyTimeSeries, detectRecurringTransactions } =
      await import("@/lib/ml/predictor");

    const txs = snap.transactions.map((t: any) => ({
      amount: t.amount, merchant: t.merchant, description: t.category, date: t.date,
    }));
    if (txs.length < 2) return "Not enough transaction history to forecast. Sync more data first.";

    const cats = predictCategorySpending(txs);
    const monthly = buildMonthlyTimeSeries(txs.map((t) => ({ amount: t.amount, date: t.date })), 12);
    const spendSeries = monthly.map((m) => m.expense).filter((v) => v > 0);
    const overall = predictNextValue(spendSeries.length >= 2 ? spendSeries : [0, 0], Math.ceil(days / 30) || 1);
    const recurring = detectRecurringTransactions(
      txs.map((t) => ({ merchant: t.merchant, amount: t.amount, date: t.date })),
    ).filter((m) => m.isRecurring).slice(0, 8);

    const data = {
      horizonDays: days,
      overall: {
        nextMonthPredicted: Math.round(overall.nextValue),
        trend: overall.trend,
        confidence: Math.round(overall.confidence * 100),
        volatility: Math.round(overall.volatility * 100),
        regime: overall.regime,
        anomalyRisk: Math.round(overall.anomalyProbability * 100),
        series: overall.forecast.map((f) => ({
          date: f.date,
          predicted: Math.round(f.predicted ?? 0),
          upper: Math.round(f.upperBound ?? 0),
          lower: Math.round(f.lowerBound ?? 0),
        })),
      },
      byCategory: cats.categoryInsights.slice(0, 10).map((c) => ({
        category: c.category,
        current: Math.round(c.current),
        predicted: Math.round(c.predicted),
        changePct: Math.round(c.change),
        trend: c.trend,
        anomalous: c.isAnomalous,
      })),
      totalPredicted: Math.round(cats.totalPredicted),
      topCategory: cats.topCategory,
      watchList: cats.anomalousCategories,
      committedRecurring: recurring.map((m) => ({
        merchant: m.merchant,
        avgAmount: Math.round(m.avgAmount),
        perMonth: Math.round(m.frequency * 10) / 10,
        confidence: Math.round(m.confidence * 100),
      })),
    };
    return `DATA: ${JSON.stringify(data)}\n\nMETHOD: blended exponential smoothing, linear regression, Holt-Winters and last-value, with 95% bounds widened by observed volatility. Confidence ${data.overall.confidence}% reflects fit quality (r²) and volatility — cite it and explain the drivers when you answer.`;
  },
));

tools.set("getRecommendations", def(
  "getRecommendations",
  "Get ranked, personalised money recommendations computed from live data — each has an estimated dollar impact and the evidence behind it. Use for 'what should I do', 'how do I improve', 'advice', 'optimize', 'plan' questions so the advice is grounded in the user's real numbers instead of generic tips.",
  {},
  undefined,
  async () => {
    const snap = await loadSnapshot();
    if (!snap.ok) return `Error: ${snap.error}`;
    const { accounts, transactions } = snap;

    const liquidity = accounts.filter((a: any) => a.type === "checking" || a.type === "savings").reduce((s: number, a: any) => s + a.balance, 0);
    const debt = Math.abs(accounts.filter((a: any) => a.type === "credit" || a.type === "loan").reduce((s: number, a: any) => s + a.balance, 0));

    const catMap = new Map<string, number>();
    for (const t of transactions) {
      if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
      catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
    }
    const spend = [...catMap.entries()].sort((a, b) => b[1] - a[1]);
    const totalSpend = spend.reduce((s, [, v]) => s + v, 0);
    const income = transactions.filter((t: any) => t.category === "salary").reduce((s: number, t: any) => s + Math.abs(t.amount), 0);

    const subs = new Map<string, number>();
    for (const t of transactions) if (t.isSubscription) subs.set(t.merchant, Math.abs(t.amount));
    const subTotal = [...subs.values()].reduce((s, v) => s + v, 0);

    const recs: { title: string; why: string; impact: number; effort: "low" | "medium" | "high"; action: string }[] = [];

    if (subs.size > 0) {
      recs.push({
        title: `Audit ${subs.size} recurring subscription${subs.size !== 1 ? "s" : ""}`,
        why: `${[...subs.keys()].slice(0, 4).join(", ")} recur every month and total ${fmt(subTotal)}. Cancelling the unused half is the fastest cut available to you.`,
        impact: Math.round(subTotal * 0.5 * 12),
        effort: "low",
        action: "Review recurring merchants and cancel what you no longer use",
      });
    }
    if (spend[0] && totalSpend > 0 && spend[0][1] / totalSpend > 0.3) {
      recs.push({
        title: `Cap ${spend[0][0]} spending`,
        why: `${spend[0][0]} is ${Math.round((spend[0][1] / totalSpend) * 100)}% of everything you spend (${fmt(spend[0][1])}). A single category that dominates is where a 10% cut is worth the most.`,
        impact: Math.round(spend[0][1] * 0.1 * 12),
        effort: "medium",
        action: `Set a budget for ${spend[0][0]} at 10% below current spend`,
      });
    }
    const monthlyBurn = totalSpend / Math.max(1, transactions.length) * 30;
    const runwayMonths = monthlyBurn > 0 ? liquidity / monthlyBurn : 0;
    if (runwayMonths < 3) {
      recs.push({
        title: "Build the emergency fund to 3 months",
        why: `Liquid cash of ${fmt(liquidity)} covers about ${runwayMonths.toFixed(1)} months at your current burn of ${fmt(monthlyBurn)}/mo. Below three months, one surprise becomes debt.`,
        impact: Math.round(monthlyBurn * 3 - liquidity),
        effort: "high",
        action: "Automate a transfer to savings on payday",
      });
    }
    if (debt > 0 && income > 0 && debt > income * 0.4) {
      recs.push({
        title: "Attack high-interest debt first",
        why: `Debt of ${fmt(debt)} is large relative to income. Interest on it almost certainly outruns any savings rate you can earn, so every spare dollar returns more here.`,
        impact: Math.round(debt * 0.18),
        effort: "medium",
        action: "Route surplus cash to the highest-rate balance",
      });
    }
    const flagged = transactions.filter((t: any) => (t.risk ?? 0) >= 60);
    if (flagged.length > 0) {
      recs.push({
        title: `Review ${flagged.length} flagged transaction${flagged.length !== 1 ? "s" : ""}`,
        why: `${flagged.slice(0, 3).map((t: any) => `${t.merchant} (${t.risk}% risk)`).join(", ")} deviate from your normal pattern. Unreviewed fraud compounds.`,
        impact: Math.round(flagged.reduce((s: number, t: any) => s + Math.abs(t.amount), 0)),
        effort: "low",
        action: "Open the Fraud page and confirm or dispute each alert",
      });
    }

    recs.sort((a, b) => b.impact - a.impact);
    if (recs.length === 0) return "No issues found — spending, debt and runway all look healthy.\n\nDATA: " + JSON.stringify({ recommendations: [] });
    return `DATA: ${JSON.stringify({ recommendations: recs, totalAnnualImpact: recs.reduce((s, r) => s + r.impact, 0) })}`;
  },
));

// ---------------------------------------------------------------------------
// Long-term memory tools
// ---------------------------------------------------------------------------

tools.set("remember", def(
  "remember",
  "Save a durable fact about the user so it survives into future conversations — their goals, deadlines, constraints, preferences, family situation, risk appetite. Call this whenever the user states something personal and lasting ('I get paid on the 15th', 'I'm saving for a house in 2027', 'never suggest credit cards'). Do not store transaction data — that is already live.",
  { fact: { type: "string", description: "One short fact, written in the third person" } },
  ["fact"],
  async (args) => {
    const { rememberFact } = await import("@/lib/chat/memory");
    const fact = str(args.fact, "fact", 240);
    const all = rememberFact(fact);
    return `🧠 Remembered: "${fact}" (${all.length} facts stored)`;
  },
));

tools.set("forget", def(
  "forget",
  "Delete stored facts. Pass `match` to drop facts containing that text, or omit it to clear all memory.",
  { match: { type: "string", description: "Text to match; omit to clear everything" } },
  undefined,
  async (args) => {
    const { forgetFacts } = await import("@/lib/chat/memory");
    const removed = forgetFacts(args.match ? String(args.match) : undefined);
    return `🧠 Forgot ${removed} fact(s)`;
  },
));

tools.set("getMemory", def(
  "getMemory",
  "List everything currently remembered about the user",
  {},
  undefined,
  async () => {
    const { loadFacts } = await import("@/lib/chat/memory");
    const facts = loadFacts();
    if (facts.length === 0) return "Nothing stored in long-term memory yet.";
    return `Long-term memory (${facts.length}):\n${listify(facts.map((f) => `${f.text} — saved ${new Date(f.at).toLocaleDateString()}`))}`;
  },
));

// ---------------------------------------------------------------------------
// Navigation — lets the chat drive the rest of the app
// ---------------------------------------------------------------------------

// Only these routes can be opened, so a malformed or injected argument can't be
// turned into an arbitrary URL.
const ROUTES: Record<string, string> = {
  dashboard: "/dashboard", accounts: "/accounts", transactions: "/transactions",
  spending: "/spending", budget: "/budget", goals: "/goals", insights: "/insights",
  recommendations: "/recommendations", fraud: "/fraud", cashflow: "/cashflow",
  payments: "/payments", reports: "/reports", rules: "/rules",
  workflows: "/smart-workflows", notifications: "/notifications", settings: "/settings",
  health: "/health", income: "/income", balances: "/balances", categories: "/categories",
  search: "/search", profile: "/profile", automation: "/automation",
};

let navigateHandler: ((path: string) => void) | null = null;

/** Registered by the chat UI so navigation stays inside the router. */
export function setNavigationHandler(fn: ((path: string) => void) | null): void {
  navigateHandler = fn;
}

tools.set("navigate", def(
  "navigate",
  "Open a page of the app for the user. Use it when a page shows the answer better than chat can, or when the user asks to go somewhere.",
  { page: { type: "string", description: "Page to open", enum: Object.keys(ROUTES) } },
  ["page"],
  async (args) => {
    const key = str(args.page, "page", 40).toLowerCase();
    const path = ROUTES[key];
    if (!path) return `❌ Unknown page "${key}". Available: ${Object.keys(ROUTES).join(", ")}`;
    if (!navigateHandler) return `The ${key} page is at ${path}.`;
    navigateHandler(path);
    return `✅ Opened the ${key} page`;
  },
));

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export function getAllTools(): ToolDefinition[] {
  return [...tools.values()].map((t) => t.definition);
}

/**
 * Tools that move money, delete data or change settings. The UI asks the user
 * before any of these run — the model proposes, the person approves.
 */
export const NEEDS_CONFIRMATION = new Set([
  "makePayment", "contributeToGoal",
  "deleteGoal", "deleteRule", "deleteWorkflow", "deleteBudget",
  "createRule", "createWorkflow", "runWorkflow", "toggleRule", "toggleWorkflow",
  "setBudget", "updatePreferences", "forget",
]);

/** Human-readable summary of what a call will do, shown in the approval prompt. */
export function describeCall(name: string, args: Record<string, unknown>): string {
  switch (name) {
    case "makePayment": return `Send ${fmt(Number(args.amount) || 0)} to ${args.recipient}${args.frequency && args.frequency !== "One-time" ? ` (${String(args.frequency).toLowerCase()})` : ""}.`;
    case "contributeToGoal": return `Move ${fmt(Number(args.amount) || 0)} into a savings goal.`;
    case "setBudget": return `Set the ${args.category} budget to ${fmt(Number(args.monthly) || 0)}/month.`;
    case "deleteBudget": return `Remove the ${args.category} budget.`;
    case "updatePreferences": return `Change settings: ${Object.entries(args).map(([k, v]) => `${k} → ${v}`).join(", ")}.`;
    case "forget": return args.match ? `Forget stored facts matching "${args.match}".` : `Erase all long-term memory.`;
    case "createRule": return `Create rule: IF ${args.when} THEN ${args.then}.`;
    case "createWorkflow": return `Create workflow "${args.name}": ${args.trigger} → ${args.action}.`;
    case "runWorkflow": return `Run a workflow now.`;
    default: {
      const verb = name.replace(/([A-Z])/g, " $1").toLowerCase();
      return `Perform: ${verb.trim()}.`;
    }
  }
}

/** Tools whose names start with a mutating verb must not read a stale snapshot next. */
const MUTATING = /^(create|update|delete|toggle|run|make|contribute|dismiss|set|remember|forget)/;

/** Asked for approval before a NEEDS_CONFIRMATION tool runs. Return false to cancel. */
export type ConfirmFn = (name: string, args: Record<string, unknown>) => Promise<boolean>;

export async function executeTool(
  name: string,
  args: Record<string, unknown>,
  confirm?: ConfirmFn,
): Promise<string> {
  const entry = tools.get(name);
  if (!entry) return `Error: Unknown tool "${name}"`;
  // The gate lives here rather than in the UI so every path to a write — chat,
  // voice, a future scheduled agent — has to pass through it.
  if (NEEDS_CONFIRMATION.has(name)) {
    if (!confirm) return `Blocked: "${name}" changes your data and needs approval, which isn't available here. Ask again in the chat.`;
    if (!(await confirm(name, args))) return `🚫 Cancelled by the user — nothing was changed. Ask what they'd prefer instead.`;
  }
  try {
    const result = await entry.handler(args);
    if (MUTATING.test(name)) invalidateSnapshot();
    return result;
  } catch (e: any) {
    return `Error executing "${name}": ${e?.message ?? "Unknown error"}`;
  }
}

/**
 * Runs several tool calls at once. The agent often asks for accounts, spending and
 * goals in the same round; sequentially that was the sum of their latencies.
 * Mutations are kept in order so their cache invalidation isn't raced.
 */
export async function executeTools(
  calls: { id: string; name: string; args: Record<string, unknown> }[],
  confirm?: ConfirmFn,
): Promise<{ id: string; name: string; result: string }[]> {
  const reads = calls.filter((c) => !MUTATING.test(c.name));
  const writes = calls.filter((c) => MUTATING.test(c.name));

  const readResults = await Promise.all(
    reads.map(async (c) => ({ id: c.id, name: c.name, result: await executeTool(c.name, c.args, confirm) })),
  );

  const writeResults: { id: string; name: string; result: string }[] = [];
  for (const c of writes) {
    writeResults.push({ id: c.id, name: c.name, result: await executeTool(c.name, c.args, confirm) });
  }

  // Preserve the order the model asked for, so tool_call_ids line up.
  const byId = new Map([...readResults, ...writeResults].map((r) => [r.id, r]));
  return calls.map((c) => byId.get(c.id)!);
}

export function getAllToolNames(): string[] {
  return [...tools.keys()];
}
