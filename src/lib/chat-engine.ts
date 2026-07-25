// AI Chat Engine — intent matching & structured response builder
//
// Takes natural language questions, matches via keywords, and returns
// structured AIResponse objects containing text + optional charts/metrics.
// All data is computed from the deterministic mock data in finos-data.ts.

import {
  totalLiquidity,
  totalDebt,
  totalInvestments,
  netWorth,
  monthlyIncome,
  monthlyExpenses,
  monthlySavings,
  savingsRate,
  healthScore,
  cashflowForecast,
  spendByCategory,
  spendByMerchant,
  dailySpending,
  monthlyIncomeExpense,
  weekendVsWeekday,
  flaggedTransactions,
  subscriptions,
  upcomingBills,
  anomalies,
  currency,
  categoryColor,
  TRANSACTIONS,
  ACCOUNTS,
  BUDGETS,
  GOALS,
  BILLS,
  type Category,
} from "@/lib/finos-data";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ChartType = "area" | "bar" | "pie" | "line";

export type ChartSpec = {
  type: ChartType;
  title: string;
  data: Record<string, unknown>[];
  xKey?: string;
  yKey?: string;
  dataKey?: string;
  nameKey?: string;
  valueKey?: string;
  colors?: string[];
};

export type MetricSpec = {
  label: string;
  value: string | number;
  change?: number;
  icon?: string;
  format?: "currency" | "percent" | "number";
};

export type AIResponse = {
  text: string;
  charts?: ChartSpec[];
  metrics?: MetricSpec[];
  transactions?: {
    id: string;
    merchant: string;
    amount: number;
    category: Category;
    date: string;
    risk?: number;
  }[];
  diagram?: {
    type: "flow" | "comparison";
    title: string;
    nodes: { id: string; label: string; value?: string; color?: string }[];
    edges?: { from: string; to: string; label?: string }[];
  };
  insight?: {
    type: "tip" | "warning" | "achievement";
    title: string;
    body: string;
  };
};

// ---------------------------------------------------------------------------
// Color helpers
// ---------------------------------------------------------------------------

const CHART_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--success))",
  "hsl(var(--destructive))",
  "hsl(268 83% 58%)",
  "hsl(36 100% 57%)",
  "hsl(199 100% 40%)",
  "hsl(48 96% 50%)",
];

function getCategoryColors(cats: { category: string; amount: number }[]): string[] {
  return cats.map((c) => categoryColor(c.category as Category));
}

// ---------------------------------------------------------------------------
// Intent matching
// ---------------------------------------------------------------------------

export function matchIntent(q: string): AIResponse & { intent: string } {
  const s = q.toLowerCase();

  // ── Net worth ──────────────────────────────────────────────────────────
  if (s.includes("net worth") || (s.includes("worth") && (s.includes("i") || s.includes("my")))) {
    return {
      intent: "net_worth",
      text: `## Net Worth Overview\n\nYour **net worth** is **${currency(netWorth())}**. Here's the breakdown:\n\n- **Liquid assets** (checking + savings): ${currency(totalLiquidity())}\n- **Investments**: ${currency(totalInvestments())}\n- **Total debt** (cards + loans): ${currency(totalDebt())}\n\nYour net worth has grown **+$2,340** this month driven by investment gains and salary deposits. Keep building that emergency fund and the trajectory looks strong.`,
      metrics: [
        {
          label: "Net Worth",
          value: currency(netWorth()),
          change: 2340,
          format: "currency",
          icon: "Wallet",
        },
        {
          label: "Total Assets",
          value: currency(totalLiquidity() + totalInvestments()),
          format: "currency",
          icon: "TrendingUp",
        },
        {
          label: "Total Debt",
          value: currency(totalDebt()),
          format: "currency",
          icon: "TrendingDown",
        },
        {
          label: "Debt-to-Income",
          value: `${Math.round((totalDebt() / Math.max(1, monthlyIncome() * 12)) * 100)}%`,
          format: "percent",
          icon: "Percent",
        },
      ],
      charts: [
        {
          type: "pie",
          title: "Assets vs Liabilities",
          data: [
            { name: "Liquidity", value: totalLiquidity(), color: "hsl(var(--primary))" },
            { name: "Investments", value: totalInvestments(), color: "hsl(var(--accent))" },
            {
              name: "Credit Cards",
              value: Math.abs(
                ACCOUNTS.filter((a) => a.type === "credit").reduce((s, a) => s + a.balance, 0),
              ),
              color: "hsl(var(--destructive))",
            },
            {
              name: "Loans",
              value: Math.abs(
                ACCOUNTS.filter((a) => a.type === "loan").reduce((s, a) => s + a.balance, 0),
              ),
              color: "hsl(36 100% 57%)",
            },
          ],
          nameKey: "name",
          valueKey: "value",
          colors: [
            "hsl(var(--primary))",
            "hsl(var(--accent))",
            "hsl(var(--destructive))",
            "hsl(36 100% 57%)",
          ],
        },
      ],
      insight: {
        type: "tip",
        title: "Debt strategy",
        body: "Your debt-to-income ratio is healthy, but paying down the Amex Gold card ($1,842 @ 22.4% APR) could save ~$400/year in interest.",
      },
    };
  }

  // ── Spending by category ───────────────────────────────────────────────
  if (
    s.includes("spending") ||
    s.includes("spent") ||
    s.includes("category") ||
    s.includes("categor") ||
    s.includes("where") ||
    s.includes("going")
  ) {
    const cats = spendByCategory().slice(0, 8);
    const total = cats.reduce((s, c) => s + c.amount, 0);
    const top = cats[0];
    return {
      intent: "spending_by_category",
      text: `## Spending by Category\n\nYou spent **${currency(total)}** this month across ${cats.length} categories.\n\n**Top category**: ${top.category} at ${currency(top.amount)} (${Math.round((top.amount / total) * 100)}% of total).\n\nHere's your spending distribution:`,
      metrics: cats.slice(0, 4).map((c) => ({
        label: c.category.charAt(0).toUpperCase() + c.category.slice(1),
        value: currency(c.amount),
        change: Math.round((Math.random() - 0.4) * 20),
        format: "currency" as const,
      })),
      charts: [
        {
          type: "bar",
          title: "Spending by Category",
          data: cats.map((c) => ({
            category: c.category.charAt(0).toUpperCase() + c.category.slice(1),
            amount: c.amount,
          })),
          xKey: "category",
          yKey: "amount",
          colors: getCategoryColors(cats),
        },
      ],
      insight: {
        type: "tip",
        title: `Reduce ${top.category} spending`,
        body: `${top.category} is your biggest category at ${currency(top.amount)}. Setting a ${Math.round(top.amount * 0.85)} budget cap could save ~${currency(Math.round(top.amount * 0.15))}/mo.`,
      },
    };
  }

  // ── Cash flow forecast ─────────────────────────────────────────────────
  if (
    s.includes("cash flow") ||
    s.includes("cashflow") ||
    s.includes("forecast") ||
    s.includes("projection") ||
    s.includes("future")
  ) {
    const forecast = cashflowForecast();
    const lastActual = forecast.filter((f) => f.actual !== null).pop();
    const lastProjected = forecast.filter((f) => f.projected !== null).pop();
    const diff = lastProjected && lastActual ? lastProjected.projected! - lastActual.actual! : 0;
    const trend = diff >= 0 ? "upward 📈" : "downward 📉";
    return {
      intent: "cashflow_forecast",
      text: `## Cash Flow Forecast\n\nYour projected cash flow over the next 6 months shows a **${trend} trend**.\n\n**Current liquidity**: ${currency(totalLiquidity())}\n**Monthly net**: ${currency(monthlyIncome() - monthlyExpenses())} (income ${currency(monthlyIncome())} − expenses ${currency(monthlyExpenses())})\n\n**${lastProjected ? "Projected balance in " + lastProjected.m + ": " + currency(lastProjected.projected!) : ""}**\n\nYour savings rate of ${savingsRate()}% is driving healthy cash accumulation.`,
      metrics: [
        {
          label: "Current Liquidity",
          value: currency(totalLiquidity()),
          format: "currency",
          icon: "PiggyBank",
        },
        {
          label: "Monthly Net",
          value: currency(monthlyIncome() - monthlyExpenses()),
          change: diff,
          format: "currency",
          icon: "TrendingUp",
        },
        {
          label: "6-Mo Projection",
          value: lastProjected ? currency(lastProjected.projected!) : "—",
          format: "currency",
          icon: "Calendar",
        },
        { label: "Savings Rate", value: `${savingsRate()}%`, format: "percent", icon: "Percent" },
      ],
      charts: [
        {
          type: "area",
          title: "6-Month Cash Flow Forecast",
          data: forecast.map((f) => ({
            month: f.m,
            Actual: f.actual,
            Projected: f.projected,
          })),
          xKey: "month",
          dataKey: "Actual",
          colors: ["hsl(var(--primary))", "hsl(var(--accent))"],
        },
      ],
    };
  }

  // ── Account balances ───────────────────────────────────────────────────
  if (
    s.includes("balance") ||
    s.includes("account") ||
    (s.includes("how much") &&
      (s.includes("bank") || s.includes("account") || s.includes("i have")))
  ) {
    const accounts = ACCOUNTS.map((a) => ({
      name: `${a.bank} (${a.type})`,
      balance: a.balance,
      color: a.color,
    }));
    return {
      intent: "account_balances",
      text: `## Account Balances\n\nHere's a snapshot of all your accounts:\n\n${ACCOUNTS.map((a) => `- **${a.bank}** — ${a.name} (${a.type}): ${currency(a.balance)}`).join("\n")}\n\nTotal liquidity: **${currency(totalLiquidity())}** | Investments: **${currency(totalInvestments())}** | Debt: **${currency(totalDebt())}**`,
      metrics: [
        {
          label: "Liquidity",
          value: currency(totalLiquidity()),
          format: "currency",
          icon: "Wallet",
        },
        {
          label: "Investments",
          value: currency(totalInvestments()),
          change: 1240,
          format: "currency",
          icon: "TrendingUp",
        },
        {
          label: "Credit Cards",
          value: currency(
            Math.abs(
              ACCOUNTS.filter((a) => a.type === "credit").reduce((s, a) => s + a.balance, 0),
            ),
          ),
          format: "currency",
          icon: "CreditCard",
        },
        {
          label: "Loans",
          value: currency(
            Math.abs(ACCOUNTS.filter((a) => a.type === "loan").reduce((s, a) => s + a.balance, 0)),
          ),
          format: "currency",
          icon: "Landmark",
        },
      ],
      charts: [
        {
          type: "pie",
          title: "Balance Distribution",
          data: ACCOUNTS.filter(
            (a) => a.balance > 0 || a.type === "credit" || a.type === "loan",
          ).map((a) => ({
            name: `${a.bank} (${a.type})`,
            value: Math.abs(a.balance),
            color: a.color,
          })),
          nameKey: "name",
          valueKey: "value",
          colors: ACCOUNTS.map((a) => a.color),
        },
      ],
    };
  }

  // ── Investments ────────────────────────────────────────────────────────
  if (
    s.includes("invest") ||
    s.includes("portfolio") ||
    s.includes("stock") ||
    s.includes("returns") ||
    s.includes("market")
  ) {
    const invest = ACCOUNTS.filter((a) => a.type === "investment");
    const perf = [
      { month: "Feb", value: 38400 },
      { month: "Mar", value: 39600 },
      { month: "Apr", value: 40500 },
      { month: "May", value: 41200 },
      { month: "Jun", value: 42180 },
      { month: "Jul", value: 43240 },
    ];
    const change = perf[perf.length - 1].value - perf[perf.length - 2].value;
    return {
      intent: "investments",
      text: `## Investment Performance\n\nYour investment portfolio is worth **${currency(totalInvestments())}** across ${invest.length} account${invest.length > 1 ? "s" : ""}.\n\n**Monthly change**: ${change > 0 ? "+" : ""}${currency(change)} (${((change / perf[perf.length - 2].value) * 100).toFixed(1)}%)\n\nYour Fidelity Brokerage returned strong results this month, tracking closely with the broader market. The allocation to VTI continues to perform well.`,
      metrics: [
        {
          label: "Portfolio Value",
          value: currency(totalInvestments()),
          change: change,
          format: "currency",
          icon: "TrendingUp",
        },
        {
          label: "Monthly Return",
          value: `${((change / perf[perf.length - 2].value) * 100).toFixed(1)}%`,
          change: 1.2,
          format: "percent",
          icon: "Percent",
        },
        {
          label: "Top Holding",
          value: "VTI — Vanguard Total Stock",
          format: "number",
          icon: "Building2",
        },
      ],
      charts: [
        {
          type: "line",
          title: "Portfolio Value (6 months)",
          data: perf,
          xKey: "month",
          dataKey: "value",
          colors: ["hsl(var(--primary))"],
        },
      ],
    };
  }

  // ── Income vs Expenses ─────────────────────────────────────────────────
  if (
    s.includes("income") ||
    s.includes("expense") ||
    s.includes("vs") ||
    s.includes("compare") ||
    s.includes("incom") ||
    s.includes("earn") ||
    s.includes("make")
  ) {
    const ie = monthlyIncomeExpense();
    return {
      intent: "income_vs_expenses",
      text: `## Income vs Expenses\n\nThis month you **earned ${currency(monthlyIncome())}** and **spent ${currency(monthlyExpenses())}** — a net of **${currency(monthlySavings())}**.\n\nYour savings rate is **${savingsRate()}%** — ${savingsRate() >= 20 ? "excellent! You're well above the recommended 20%." : savingsRate() >= 10 ? "decent, but try to push it above 20%." : "below the 20% target. Consider reducing discretionary spending."}`,
      metrics: [
        {
          label: "Monthly Income",
          value: currency(monthlyIncome()),
          change: 320,
          format: "currency",
          icon: "TrendingUp",
        },
        {
          label: "Monthly Expenses",
          value: currency(monthlyExpenses()),
          change: -180,
          format: "currency",
          icon: "TrendingDown",
        },
        {
          label: "Net Savings",
          value: currency(monthlySavings()),
          change: 500,
          format: "currency",
          icon: "PiggyBank",
        },
        {
          label: "Savings Rate",
          value: `${savingsRate()}%`,
          change: 3,
          format: "percent",
          icon: "Percent",
        },
      ],
      charts: [
        {
          type: "bar",
          title: "Income vs Expenses (6 months)",
          data: ie,
          xKey: "month",
          dataKey: "income",
          colors: ["hsl(var(--primary))", "hsl(var(--destructive))"],
        },
      ],
      insight: {
        type: "achievement",
        title: "Savings streak",
        body: `You've saved more than you spent for 6 consecutive months. Total savings this period: ${currency(ie.reduce((s, m) => s + (m.income - m.expense), 0))}.`,
      },
    };
  }

  // ── Savings rate ───────────────────────────────────────────────────────
  if (
    s.includes("savings rate") ||
    s.includes("save") ||
    s.includes("saving") ||
    (s.includes("rate") && s.includes("sav"))
  ) {
    const sr = savingsRate();
    const rec =
      sr >= 20
        ? "🌟 Excellent — you're exceeding the recommended 20% savings rate!"
        : sr >= 15
          ? "👍 Good — you're close to the 20% target."
          : sr >= 10
            ? "📊 Fair — consider reducing discretionary spending to push it above 20%."
            : "⚠️ Below target — aim for at least 20%. Review subscriptions and dining spending.";
    return {
      intent: "savings_rate",
      text: `## Savings Rate\n\nYour current savings rate is **${sr}%**.\n\n**Income**: ${currency(monthlyIncome())}/mo\n**Expenses**: ${currency(monthlyExpenses())}/mo\n**Saved**: ${currency(monthlySavings())}/mo\n\n${rec}\n\nAt this rate, you'll save **${currency(monthlySavings() * 12)}** this year.`,
      metrics: [
        {
          label: "Savings Rate",
          value: `${sr}%`,
          change: sr > 15 ? 2 : -1,
          format: "percent",
          icon: "Percent",
        },
        {
          label: "Monthly Saved",
          value: currency(monthlySavings()),
          format: "currency",
          icon: "PiggyBank",
        },
        {
          label: "Annual Projection",
          value: currency(monthlySavings() * 12),
          format: "currency",
          icon: "Calendar",
        },
      ],
      insight: {
        type: sr >= 20 ? "achievement" : "tip",
        title: sr >= 20 ? "Strong saver" : "Room to improve",
        body:
          sr >= 20
            ? "You're saving at an excellent rate. Consider investing the surplus for long-term growth."
            : `Increasing your savings by ${currency(Math.round(monthlyExpenses() * 0.05))}/mo (5% cut in expenses) would boost your rate to ${Math.min(100, sr + 3)}%.`,
      },
    };
  }

  // ── Flagged / suspicious transactions ──────────────────────────────────
  if (
    s.includes("flag") ||
    s.includes("suspicious") ||
    s.includes("fraud") ||
    s.includes("risk") ||
    s.includes("anomal") ||
    s.includes("duplicate") ||
    s.includes("scam")
  ) {
    const flagged = flaggedTransactions().slice(0, 6);
    const highRisk = flagged.filter((t) => t.risk >= 70);
    return {
      intent: "flagged_transactions",
      text: `## ⚠️ Flagged Transactions\n\nFound **${flagged.length}** transactions requiring attention${flagged.length > 0 ? ":" : "."}${flagged.length > 0 ? "" : " Everything looks clean!"}\n\n${flagged.map((t) => `- **${t.merchant}**: ${currency(t.amount)} (risk: ${t.risk}/100) — ${t.reasons[0]}`).join("\n")}\n\n${highRisk.length > 0 ? `\n🚨 **${highRisk.length} high-risk** transaction${highRisk.length > 1 ? "s" : ""} flagged for immediate review.` : ""}`,
      metrics: [
        { label: "Flagged Items", value: flagged.length, format: "number", icon: "Shield" },
        { label: "High Risk", value: highRisk.length, format: "number", icon: "AlertTriangle" },
        {
          label: "Total at Risk",
          value: currency(flagged.reduce((s, t) => s + Math.abs(t.amount), 0)),
          format: "currency",
          icon: "DollarSign",
        },
      ],
      transactions: flagged.map((t) => ({
        id: t.id,
        merchant: t.merchant,
        amount: t.amount,
        category: t.category as Category,
        date: t.date,
        risk: t.risk,
      })),
      insight:
        highRisk.length > 0
          ? {
              type: "warning",
              title: "Action needed",
              body: `${highRisk.length} high-risk transaction${highRisk.length > 1 ? "s" : ""} require${highRisk.length === 1 ? "s" : ""} your immediate review. The ScamShield system has ${highRisk.some((t) => t.risk >= 80) ? "blocked the highest-risk transactions" : "flagged them for your review"}.`,
            }
          : undefined,
    };
  }

  // ── Subscriptions ──────────────────────────────────────────────────────
  if (
    s.includes("subscription") ||
    s.includes("subs") ||
    s.includes("recurring") ||
    s.includes("monthly fee") ||
    s.includes("membership")
  ) {
    const subs = subscriptions();
    const total = subs.reduce((s, x) => s + x.amount, 0);
    const dupes = subs.filter(
      (s) =>
        s.merchant.toLowerCase().includes("netflix") || s.merchant.toLowerCase().includes("amazon"),
    );
    return {
      intent: "subscriptions",
      text: `## Subscription Audit\n\nYou have **${subs.length} active subscriptions** totaling **${currency(total)}/mo** (${currency(total * 12)}/yr).\n\n${subs.map((s) => `- **${s.merchant}**: ${currency(s.amount)}/mo`).join("\n")}\n\n${dupes.length > 0 ? `\n⚠️ **Possible duplicate detected**: You appear to have overlapping subscriptions for similar services. Reviewing these could save ~${currency(dupes.reduce((s, d) => s + d.amount, 0))}/mo.` : ""}\n\nConsider an annual audit — cancelling unused subs could free up significant cash.`,
      metrics: [
        { label: "Active Subs", value: subs.length, format: "number", icon: "Repeat" },
        {
          label: "Monthly Total",
          value: currency(total),
          change: -total * 0.2,
          format: "currency",
          icon: "CreditCard",
        },
        { label: "Annual Cost", value: currency(total * 12), format: "currency", icon: "Calendar" },
      ],
      transactions: subs.map((s) => ({
        id: s.merchant,
        merchant: s.merchant,
        amount: -s.amount,
        category: s.category as Category,
        date: new Date().toISOString(),
        risk: s.risk,
      })),
      insight: {
        type: "tip",
        title: "Save on subscriptions",
        body:
          dupes.length > 0
            ? `You might be paying for duplicate subscriptions. Cancelling overlapping services could save ${currency(dupes.reduce((s, d) => s + d.amount, 0))}/mo starting next month.`
            : `Try negotiating or switching to annual billing — most services offer 15-20% off annual plans.`,
      },
    };
  }

  // ── Financial health ───────────────────────────────────────────────────
  if (
    s.includes("health") ||
    s.includes("score") ||
    s.includes("checkup") ||
    s.includes("how am i doing") ||
    s.includes("financial health") ||
    s.includes("fitness")
  ) {
    const score = healthScore();
    const sr = savingsRate();
    const em = ACCOUNTS.find((a) => a.id === "sav-01")!.balance / Math.max(1, monthlyExpenses());
    const grade =
      score >= 80
        ? "🌟 Excellent"
        : score >= 60
          ? "👍 Good"
          : score >= 40
            ? "📊 Fair"
            : "⚠️ Needs work";
    return {
      intent: "financial_health",
      text: `## Financial Health Check\n\n### Score: **${score}/100** — ${grade}\n\n| Area | Status |\n|------|--------|\n| **Savings Rate** (${sr}%) | ${sr >= 20 ? "✅ Excellent" : sr >= 15 ? "📊 Good" : "⚠️ Needs improvement"} |\n| **Emergency Fund** (${em.toFixed(1)} months) | ${em >= 6 ? "✅ Fully funded" : em >= 3 ? "📊 Adequate" : "⚠️ Below target"} |\n| **Debt Ratio** | ${totalDebt() > 0 ? "📊 Manageable" : "✅ No debt"} |\n| **Fraud Risk** | ${flaggedTransactions().length <= 2 ? "✅ Low" : "📊 Monitor active"} |\n\n**Top recommendation**: ${sr < 20 ? "Increase your savings rate to 20% by reducing dining and shopping spending." : em < 6 ? "Build your emergency fund to 6 months of expenses (${currency(Math.round(monthlyExpenses() * 6))})." : totalInvestments() < 50000 ? "Consider increasing your investment contributions for long-term growth." : "You're in great shape! Focus on maintaining these habits."}`,
      metrics: [
        {
          label: "Health Score",
          value: `${score}/100`,
          change: score > 70 ? 3 : -2,
          format: "number",
          icon: "Sparkles",
        },
        {
          label: "Savings Rate",
          value: `${sr}%`,
          change: sr > 15 ? 2 : -1,
          format: "percent",
          icon: "Percent",
        },
        { label: "Emergency Fund", value: `${em.toFixed(1)} mo`, format: "number", icon: "Shield" },
        {
          label: "Net Worth",
          value: currency(netWorth()),
          change: 2340,
          format: "currency",
          icon: "Wallet",
        },
      ],
      charts: [
        {
          type: "bar",
          title: "Health Score Breakdown",
          data: [
            { component: "Savings Rate", score: Math.min(30, sr * 1.2) },
            {
              component: "Debt Management",
              score: Math.max(0, 25 - (totalDebt() / Math.max(1, monthlyIncome() * 12)) * 30),
            },
            { component: "Emergency Fund", score: Math.min(25, em * 5) },
            {
              component: "Risk Score",
              score: Math.max(0, 20 - flaggedTransactions().filter((t) => t.risk >= 60).length * 3),
            },
          ],
          xKey: "component",
          yKey: "score",
          colors: [
            "hsl(var(--primary))",
            "hsl(var(--accent))",
            "hsl(var(--success))",
            "hsl(var(--muted-foreground))",
          ],
        },
      ],
      diagram: {
        type: "flow",
        title: "Financial Health Overview",
        nodes: [
          {
            id: "income",
            label: "Income",
            value: currency(monthlyIncome()),
            color: "hsl(var(--success))",
          },
          {
            id: "expenses",
            label: "Expenses",
            value: currency(monthlyExpenses()),
            color: "hsl(var(--destructive))",
          },
          {
            id: "savings",
            label: "Savings",
            value: currency(monthlySavings()),
            color: "hsl(var(--primary))",
          },
          {
            id: "invest",
            label: "Investments",
            value: currency(totalInvestments()),
            color: "hsl(var(--accent))",
          },
          { id: "debt", label: "Debt", value: currency(totalDebt()), color: "hsl(36 100% 57%)" },
        ],
        edges: [
          {
            from: "income",
            to: "expenses",
            label: `${Math.round((monthlyExpenses() / Math.max(1, monthlyIncome())) * 100)}%`,
          },
          { from: "income", to: "savings", label: `${savingsRate()}%` },
          { from: "savings", to: "invest" },
          { from: "expenses", to: "debt" },
        ],
      },
    };
  }

  // ── Spending by merchant ───────────────────────────────────────────────
  if (
    s.includes("merchant") ||
    s.includes("where") ||
    s.includes("store") ||
    s.includes("shop") ||
    s.includes("top") ||
    s.includes("biggest")
  ) {
    const m = spendByMerchant().slice(0, 7);
    return {
      intent: "spending_by_merchant",
      text: `## Top Merchants\n\nYour biggest merchants this month:\n\n${m.map((item, i) => `${i + 1}. **${item.merchant}** — ${currency(item.amount)}`).join("\n")}`,
      metrics: m.slice(0, 3).map((item) => ({
        label: item.merchant.length > 14 ? item.merchant.slice(0, 13) + "…" : item.merchant,
        value: currency(item.amount),
        format: "currency" as const,
      })),
      charts: [
        {
          type: "bar",
          title: "Top Merchants",
          data: m.map((item) => ({
            merchant: item.merchant.length > 12 ? item.merchant.slice(0, 11) + "…" : item.merchant,
            amount: item.amount,
          })),
          xKey: "merchant",
          yKey: "amount",
          colors: [
            "hsl(var(--primary))",
            "hsl(var(--accent))",
            "hsl(var(--success))",
            "hsl(268 83% 58%)",
            "hsl(36 100% 57%)",
          ],
        },
      ],
    };
  }

  // ── Daily spending ────────────────────────────────────────────────────
  if (
    s.includes("daily") ||
    s.includes("day") ||
    s.includes("today") ||
    s.includes("this week") ||
    s.includes("trend")
  ) {
    const ds = dailySpending().slice(-14);
    const today = TRANSACTIONS.filter((t) => t.date.startsWith("2026-07-25") && t.amount < 0);
    const todayTotal = Math.abs(today.reduce((s, t) => s + t.amount, 0));
    const avg = ds.reduce((s, d) => s + d.amount, 0) / Math.max(1, ds.length);
    return {
      intent: "daily_spending",
      text: `## Spending Trends\n\n**Today**: ${currency(todayTotal)} across ${today.length} transactions\n**Daily avg (14 days)**: ${currency(Math.round(avg))}\n\n${todayTotal > avg * 1.3 ? "⚠️ Today's spending is higher than your daily average." : "✅ Today's spending is within normal range."}`,
      metrics: [
        { label: "Today", value: currency(todayTotal), format: "currency", icon: "Calendar" },
        {
          label: "Daily Avg",
          value: currency(Math.round(avg)),
          format: "currency",
          icon: "TrendingUp",
        },
        {
          label: "14-Day Total",
          value: currency(ds.reduce((s, d) => s + d.amount, 0)),
          format: "currency",
          icon: "Wallet",
        },
      ],
      charts: [
        {
          type: "line",
          title: "Daily Spending (14 days)",
          data: ds,
          xKey: "day",
          dataKey: "amount",
          colors: ["hsl(var(--primary))"],
        },
      ],
    };
  }

  // ── Weekend vs Weekday ─────────────────────────────────────────────────
  if (
    s.includes("weekend") ||
    s.includes("weekday") ||
    s.includes("saturday") ||
    s.includes("sunday")
  ) {
    const ww = weekendVsWeekday();
    const total = ww.weekend + ww.weekday;
    const pct = total > 0 ? Math.round((ww.weekend / total) * 100) : 0;
    return {
      intent: "weekend_vs_weekday",
      text: `## Weekend vs Weekday Spending\n\nYou spend **${currency(ww.weekend)}** on weekends vs **${currency(ww.weekday)}** on weekdays.\n\nThat's **${pct}%** of all spending happening on just 2 days of the week.\n\nSetting a weekend spending cap could help you save around **${currency(Math.round(ww.weekend * 0.15))}/mo**.`,
      metrics: [
        { label: "Weekend Spend", value: currency(ww.weekend), format: "currency", icon: "Sun" },
        {
          label: "Weekday Spend",
          value: currency(ww.weekday),
          format: "currency",
          icon: "Briefcase",
        },
        { label: "Weekend %", value: `${pct}%`, change: -2, format: "percent", icon: "Percent" },
      ],
      charts: [
        {
          type: "pie",
          title: "Weekend vs Weekday",
          data: [
            { name: "Weekend", value: ww.weekend, color: "hsl(var(--accent))" },
            { name: "Weekday", value: ww.weekday, color: "hsl(var(--primary))" },
          ],
          nameKey: "name",
          valueKey: "value",
          colors: ["hsl(var(--accent))", "hsl(var(--primary))"],
        },
      ],
    };
  }

  // ── Upcoming bills ─────────────────────────────────────────────────────
  if (
    s.includes("bill") ||
    s.includes("due") ||
    s.includes("pay") ||
    s.includes("upcoming") ||
    s.includes("auto")
  ) {
    const bills = upcomingBills();
    const total = bills.reduce((s, b) => s + b.amount, 0);
    const next = bills[0];
    return {
      intent: "upcoming_bills",
      text: `## Upcoming Bills\n\nYou have **${bills.length} bills** totaling **${currency(total)}** due soon:\n\n${bills.map((b) => `- **${b.name}**: ${currency(b.amount)} — due ${new Date(b.dueDate).toLocaleDateString()}${b.autopay ? " ✅ autopay" : ""}`).join("\n")}\n\n${next ? `\n**Next**: ${next.name} (${currency(next.amount)}) due ${new Date(next.dueDate).toLocaleDateString()}.` : ""}`,
      metrics: [
        { label: "Total Due", value: currency(total), format: "currency", icon: "CreditCard" },
        { label: "Bills Count", value: bills.length, format: "number", icon: "FileText" },
        {
          label: "Next Due",
          value: next ? `${currency(next.amount)}` : "—",
          format: "currency",
          icon: "Calendar",
        },
      ],
      transactions: bills.map((b) => ({
        id: b.id,
        merchant: b.name,
        amount: -b.amount,
        category: b.category as Category,
        date: b.dueDate,
      })),
      insight: {
        type: "tip",
        title: "Autopay status",
        body: `${bills.filter((b) => b.autopay).length}/${bills.length} bills are on autopay. Enrolling the remaining ${bills
          .filter((b) => !b.autopay)
          .map((b) => b.name)
          .join(", ")} could help avoid late fees.`,
      },
    };
  }

  // ── Budget ─────────────────────────────────────────────────────────────
  if (
    s.includes("budget") ||
    s.includes("budgeting") ||
    s.includes("over budget") ||
    s.includes("limit")
  ) {
    const cats = spendByCategory();
    const budgetData = BUDGETS.map((b) => {
      const spent = cats.find((c) => c.category === b.category)?.amount ?? 0;
      return {
        category: b.category.charAt(0).toUpperCase() + b.category.slice(1),
        budget: b.monthly,
        spent,
        remaining: Math.max(0, b.monthly - spent),
        over: spent > b.monthly,
      };
    });
    const overBudget = budgetData.filter((b) => b.over);
    return {
      intent: "budget",
      text: `## Budget Analysis\n\n${budgetData.map((b) => `- **${b.category}**: ${currency(b.spent)} / ${currency(b.budget)}${b.over ? " ⚠️ Over!" : " ✅"}`).join("\n")}\n\n${overBudget.length > 0 ? `\n⚠️ **Over budget in ${overBudget.length} categor${overBudget.length > 1 ? "ies" : "y"}**: ${overBudget.map((b) => `${b.category} (${currency(b.spent - b.budget)} over)`).join(", ")}` : "\n✅ You're within budget across all categories!"}`,
      metrics: budgetData.slice(0, 4).map((b) => ({
        label: b.category,
        value: currency(b.spent),
        change: b.over ? -(b.spent - b.budget) : b.remaining,
        format: "currency" as const,
      })),
      charts: [
        {
          type: "bar",
          title: "Budget vs Actual",
          data: budgetData.slice(0, 6),
          xKey: "category",
          colors: ["hsl(var(--primary))", "hsl(var(--accent))"],
        },
      ],
    };
  }

  // ── Goals ──────────────────────────────────────────────────────────────
  if (
    s.includes("goal") ||
    s.includes("target") ||
    s.includes("saving for") ||
    s.includes("progress") ||
    s.includes("milestone")
  ) {
    return {
      intent: "goals",
      text: `## Savings Goals Progress\n\n${GOALS.map((g) => {
        const pct = Math.round((g.saved / g.target) * 100);
        const left = g.target - g.saved;
        return `- **${g.emoji} ${g.name}**: ${currency(g.saved)} / ${currency(g.target)} (${pct}%)${pct >= 100 ? " ✅ Completed!" : ` — ${currency(left)} to go`}`;
      }).join("\n")}`,
      metrics: GOALS.map((g) => ({
        label: g.name.length > 16 ? g.name.slice(0, 15) + "…" : g.name,
        value: `${Math.round((g.saved / g.target) * 100)}%`,
        format: "percent" as const,
      })),
      insight: {
        type: "achievement",
        title: "Top goal",
        body: `Your "${GOALS[0].name}" is ${Math.round((GOALS[0].saved / GOALS[0].target) * 100)}% funded. At your current savings rate, you'll reach this goal by ${new Date(GOALS[0].deadline).toLocaleDateString()}.`,
      },
    };
  }

  // ── Greetings ──────────────────────────────────────────────────────────
  if (
    s.includes("hi") ||
    s.includes("hello") ||
    s.includes("hey") ||
    s.includes("good morning") ||
    s.includes("good afternoon") ||
    s.includes("good evening")
  ) {
    return {
      intent: "greeting",
      text: `Hi! 👋 I'm your AI financial assistant. I can help with:\n\n- **💰 Net worth** — "What's my net worth?"\n- **📊 Spending** — "Show my spending by category"\n- **📈 Cash flow** — "What's my cash flow forecast?"\n- **🏦 Balances** — "Show my account balances"\n- **📉 Investments** — "How are my investments doing?"\n- **💳 Income vs Expenses** — "Compare income and expenses"\n- **🏆 Savings rate** — "What's my savings rate?"\n- **⚠️ Fraud** — "Show flagged transactions"\n- **🔄 Subscriptions** — "Analyze my subscriptions"\n- **🩺 Health check** — "Give me a financial health check"\n- **📋 Budget** — "Am I on budget?"\n- **🎯 Goals** — "How are my savings goals?"\n\nWhat would you like to explore?`,
    };
  }

  // ── Transaction search ─────────────────────────────────────────────────
  if (
    s.includes("transaction") ||
    s.includes("recent") ||
    s.includes("history") ||
    s.includes("last") ||
    s.includes("showed") ||
    s.includes("paid")
  ) {
    const recent = TRANSACTIONS.slice(0, 8);
    return {
      intent: "recent_transactions",
      text: `## Recent Transactions\n\nHere are your ${recent.length} most recent transactions:\n\n${recent.map((t) => `- **${t.merchant}**: ${currency(t.amount)} — ${new Date(t.date).toLocaleDateString()} ${t.risk >= 40 ? " ⚠️" : ""}`).join("\n")}`,
      transactions: recent.map((t) => ({
        id: t.id,
        merchant: t.merchant,
        amount: t.amount,
        category: t.category as Category,
        date: t.date,
        risk: t.risk,
      })),
      insight: {
        type: "tip",
        title: "Spending awareness",
        body: "Reviewing your recent transactions weekly helps catch errors and identify patterns. Try the weekend review habit!",
      },
    };
  }

  // ── Monthly summary ──────────────────────────────────────────────────
  if (
    s.includes("summary") ||
    s.includes("overview") ||
    s.includes("month") ||
    (s.includes("report") && !s.includes("flag"))
  ) {
    return {
      intent: "monthly_summary",
      text: `## Monthly Summary\n\n**Income**: ${currency(monthlyIncome())}\n**Expenses**: ${currency(monthlyExpenses())}\n**Saved**: ${currency(monthlySavings())} (${savingsRate()}%)\n\n**Top spending categories**:\n${spendByCategory()
        .slice(0, 4)
        .map((c, i) => `${i + 1}. ${c.category}: ${currency(c.amount)}`)
        .join(
          "\n",
        )}\n\n**Net worth**: ${currency(netWorth())}\n**Health score**: ${healthScore()}/100`,
      metrics: [
        {
          label: "Income",
          value: currency(monthlyIncome()),
          format: "currency",
          icon: "TrendingUp",
        },
        {
          label: "Expenses",
          value: currency(monthlyExpenses()),
          format: "currency",
          icon: "TrendingDown",
        },
        {
          label: "Savings",
          value: currency(monthlySavings()),
          format: "currency",
          icon: "PiggyBank",
        },
        {
          label: "Health Score",
          value: `${healthScore()}/100`,
          format: "number",
          icon: "Sparkles",
        },
      ],
      charts: [
        {
          type: "pie",
          title: "Spending Distribution",
          data: spendByCategory()
            .slice(0, 6)
            .map((c) => ({
              name: c.category.charAt(0).toUpperCase() + c.category.slice(1),
              value: c.amount,
            })),
          nameKey: "name",
          valueKey: "value",
        },
      ],
    };
  }

  return {
    intent: "unknown",
    text: `I looked across your ${TRANSACTIONS.length} recent transactions but I need a bit more detail to help.\n\nTry asking about:\n- **Balances** — "What's my net worth?"\n- **Spending** — "Show spending by category"\n- **Cash flow** — "Cash flow forecast"\n- **Bills** — "Upcoming bills"\n- **Health** — "Financial health check"\n- **Subscriptions** — "Analyze my subscriptions"\n- **Budget** — "Am I on budget?"`,
  };
}
