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
    try {
      const { createGoal } = await import("@/lib/goals.functions");
      await createGoal({ data: { name: args.name as string, emoji: (args.emoji as string) ?? "🎯", target: args.target as number, deadline: args.deadline as string } });
      return `✅ Goal created: "${args.name}" — target ${fmt(args.target as number)}, due ${args.deadline}`;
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
    try {
      const { contributeToGoal } = await import("@/lib/goals.functions");
      await contributeToGoal({ data: { id: args.id as string, amount: args.amount as number } });
      return `✅ Contributed ${fmt(args.amount as number)} to goal`;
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

tools.set("createRule", def(
  "createRule",
  "Create a new transaction categorization or alert rule",
  {
    when: { type: "string", description: "Condition (e.g. 'Merchant contains Amazon')" },
    then: { type: "string", description: "Action (e.g. 'Category = Shopping')" },
  },
  ["when", "then"],
  async (args) => {
    try {
      const { createRule } = await import("@/lib/workflows.functions");
      await createRule({ data: { when: args.when as string, then: args.then as string } });
      return `✅ Rule created: IF "${args.when}" THEN "${args.then}"`;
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
  "Create a new automation workflow",
  {
    name: { type: "string", description: "Workflow name" },
    trigger: { type: "string", description: "Trigger condition (e.g. 'Every purchase')" },
    action: { type: "string", description: "Action to perform (e.g. 'Move round-up cents to savings')" },
  },
  ["name", "trigger", "action"],
  async (args) => {
    try {
      const { createWorkflow } = await import("@/lib/workflows.functions");
      await createWorkflow({ data: { name: args.name as string, trigger: args.trigger as string, action: args.action as string } });
      return `✅ Workflow created: "${args.name}"`;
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
  "Trigger a workflow to run immediately",
  {
    id: { type: "string", description: "Workflow ID to run" },
  },
  ["id"],
  async (args) => {
    try {
      const { runWorkflow } = await import("@/lib/workflows.functions");
      await runWorkflow({ data: { id: args.id as string } });
      return `✅ Workflow triggered`;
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
    try {
      const { createPayment } = await import("@/lib/payments.functions");
      await createPayment({ data: { recipient: args.recipient as string, amount: args.amount as number, reference: (args.reference as string) ?? "", frequency: (args.frequency as string) ?? "One-time" } });
      return `✅ Payment created: ${fmt(args.amount as number)} to ${args.recipient}`;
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

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export function getAllTools(): ToolDefinition[] {
  return [...tools.values()].map((t) => t.definition);
}

/** Tools whose names start with a mutating verb must not read a stale snapshot next. */
const MUTATING = /^(create|update|delete|toggle|run|make|contribute|dismiss)/;

export async function executeTool(name: string, args: Record<string, unknown>): Promise<string> {
  const entry = tools.get(name);
  if (!entry) return `Error: Unknown tool "${name}"`;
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
): Promise<{ id: string; name: string; result: string }[]> {
  const reads = calls.filter((c) => !MUTATING.test(c.name));
  const writes = calls.filter((c) => MUTATING.test(c.name));

  const readResults = await Promise.all(
    reads.map(async (c) => ({ id: c.id, name: c.name, result: await executeTool(c.name, c.args) })),
  );

  const writeResults: { id: string; name: string; result: string }[] = [];
  for (const c of writes) {
    writeResults.push({ id: c.id, name: c.name, result: await executeTool(c.name, c.args) });
  }

  // Preserve the order the model asked for, so tool_call_ids line up.
  const byId = new Map([...readResults, ...writeResults].map((r) => [r.id, r]));
  return calls.map((c) => byId.get(c.id)!);
}

export function getAllToolNames(): string[] {
  return [...tools.keys()];
}
