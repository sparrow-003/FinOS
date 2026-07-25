import { ChatMemory, chatMemory, type Message, type ChatContext, type Intent } from "./memory";

const INTENTS: Intent[] = [
  {
    id: "greeting", patterns: ["hello", "hi", "hey", "good morning", "good evening", "what's up", "start", "begin"],
    response: (_v, ctx) => {
      const name = ctx.userName ? ` ${ctx.userName}` : "";
      const h = new Date().getHours();
      const g = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
      return `${g}${name}! I'm your AI CFO. I monitor ${ctx.accountsCount ?? 0} account(s) with ${ctx.flaggedTxns ?? 0} flagged transactions. Ask about spending, fraud, budgets, or anything financial.`;
    },
    category: "general", priority: 100, learnable: false,
  },
  {
    id: "balance", patterns: ["balance", "how much money", "my balance", "account balance", "what do i have", "net worth", "total", "all accounts"],
    response: (_, ctx) => {
      if (!ctx.accountsCount) return "I don't have your account data yet. Try Settings > Bank Connection > Sync Now.";
      return `You have ${ctx.accountsCount} linked account${ctx.accountsCount !== 1 ? "s" : ""}.\n${ctx.monthlyIncome ? `• Monthly income: $${Math.round(ctx.monthlyIncome)}\n` : ""}${ctx.monthlyExpenses ? `• Monthly expenses: $${Math.round(ctx.monthlyExpenses)}\n` : ""}${ctx.savingsRate !== undefined ? `• Savings rate: ${Math.round(ctx.savingsRate * 100)}%\n` : ""}${ctx.healthScore !== undefined ? `• Financial health: ${Math.round(ctx.healthScore)}/100` : ""}`;
    },
    category: "accounts", priority: 90, learnable: false,
  },
  {
    id: "spending", patterns: ["spending", "where is my money going", "spent", "expenses", "what am i spending on", "budget", "where did i spend", "burn rate"],
    response: (_, ctx) => {
      if (!ctx.monthlyExpenses) return "No spending data yet. Sync your bank accounts.";
      return `Your monthly expenses are $${Math.round(ctx.monthlyExpenses)}.${ctx.monthlyIncome ? ` That's ${Math.round((ctx.monthlyExpenses / ctx.monthlyIncome) * 100)}% of your $${Math.round(ctx.monthlyIncome)} income.` : ""} ${ctx.healthScore !== undefined ? `Your health score is ${Math.round(ctx.healthScore)}/100.` : ""} Check the Spending page for category breakdowns.`;
    },
    category: "analytics", priority: 80, learnable: false,
  },
  {
    id: "fraud", patterns: ["fraud", "suspicious", "scam", "unauthorized", "flagged", "risk", "anomaly", "alert", "security"],
    response: (_, ctx) => {
      if (!ctx.flaggedTxns || ctx.flaggedTxns === 0) return "✅ No suspicious activity detected. All transactions appear normal based on your spending patterns.";
      return `⚠️ I've flagged ${ctx.flaggedTxns} transaction${ctx.flaggedTxns !== 1 ? "s" : ""} for review.\n\nGo to the **Fraud Detection** page for details. Each alert includes:\n• Risk score (0-100%)\n• ML signal breakdown\n• Specific reasons why it was flagged\n\nWould you like me to describe how the scoring works?`;
    },
    category: "security", priority: 85, learnable: false,
  },
  {
    id: "fraud_explain", patterns: ["how fraud works", "how does fraud detection work", "fraud scoring", "how do you detect", "ml signals", "scoring algorithm"],
    response: () => `I use 8 statistical signals to score every transaction:\n\n1. **Amount z-score** (25% weight) — how far from your average\n2. **New merchant** (20%) — first time with this payee\n3. **Hour anomaly** (10%) — unusual time of day\n4. **High amount ratio** (15%) — amount vs your normal range\n5. **Rare merchant** (10%) — very infrequent merchant\n6. **Weekend unusual** (5%) — large weekend transactions\n7. **Spending velocity** (10%) — transaction vs weekly avg\n8. **Category deviation** (5%) — unusual for this category\n\nThresholds adapt as you make more transactions.`,
    category: "security", priority: 84, learnable: false,
  },
  {
    id: "savings", patterns: ["save", "saving", "savings", "emergency fund", "goal", "rainy day", "retirement", "nest egg"],
    response: (_, ctx) => {
      if (ctx.savingsRate === undefined) return "Sync your accounts to analyze savings.";
      const rate = ctx.savingsRate;
      if (rate < 0.05) return `You're saving ${Math.round(rate * 100)}% — that's below the recommended 20%. Even cutting $${Math.round((ctx.monthlyExpenses ?? 2000) * 0.05)}/mo in dining would make a difference. Check the Budget page for suggestions.`;
      if (rate < 0.1) return `You're saving ${Math.round(rate * 100)}%. The 20% target would mean saving $${Math.round((ctx.monthlyIncome ?? 5000) * 0.2)}/mo. You're $${Math.round((ctx.monthlyIncome ?? 5000) * 0.2 - (ctx.monthlySavings ?? 500))}/mo away.`;
      if (rate < 0.2) return `You're saving ${Math.round(rate * 100)}% — good progress! The recommended 20% target is within reach. Keep it up.`;
      return `Excellent — you're saving ${Math.round(rate * 100)}%! That's above the 20% benchmark. Your future self will thank you.`;
    },
    category: "analytics", priority: 75, learnable: false,
  },
  {
    id: "predict", patterns: ["predict", "forecast", "future", "will i", "projection", "trend", "outlook", "expect"],
    response: (_, ctx) => {
      if (!ctx.monthlyExpenses) return "I need transaction history to forecast. Sync your accounts first.";
      const dir = ctx.healthScore !== undefined && ctx.healthScore > 65 ? "stable with slight growth" : "requires attention";
      return `Based on your history, your spending outlook is **${dir}**.\n\n• Current monthly: $${Math.round(ctx.monthlyExpenses)}\n${ctx.monthlyIncome ? `• Income: $${Math.round(ctx.monthlyIncome)}/mo\n` : ""}• The Insights page has detailed ML-powered forecasts with confidence intervals.\n\nWould you like specific predictions for a category like dining or subscriptions?`;
    },
    category: "analytics", priority: 70, learnable: false,
  },
  {
    id: "sync", patterns: ["sync", "refresh", "update", "latest", "recent transactions", "pull", "fetch"],
    response: (_, ctx) => {
      if (ctx.lastSyncAt) return `Last synced ${new Date(ctx.lastSyncAt).toLocaleString()}. Go to **Settings > Bank Connection** and click **Sync Now** to pull the latest data from your bank.`;
      return "No sync history found. Go to **Settings > Bank Connection** and click **Sync Now**.";
    },
    category: "system", priority: 65, learnable: false,
  },
  {
    id: "health", patterns: ["health", "score", "how am i doing", "financial health", "rating", "report card", "grade"],
    response: (_, ctx) => {
      if (ctx.healthScore === undefined) return "I need your data to calculate a health score.";
      const s = ctx.healthScore;
      const label = s >= 80 ? "Excellent 🟢" : s >= 60 ? "Good 💪" : s >= 40 ? "Fair ⚠️" : "Needs attention 🔴";
      return `Your financial health: **${Math.round(s)}/100** — ${label}\n\n` +
        `${s >= 80 ? "Great habits! Keep saving and investing." : ""}` +
        `${s >= 60 && s < 80 ? "Doing well! Increasing your savings rate would boost this score." : ""}` +
        `${s >= 40 && s < 60 ? "Focus on reducing debt and building an emergency fund." : ""}` +
        `${s < 40 ? "Consider reviewing your budget and cutting discretionary spending." : ""}` +
        `\n\nBreakdown available on the Health page.`;
    },
    category: "analytics", priority: 60, learnable: false,
  },
  {
    id: "help", patterns: ["help", "what can you do", "capabilities", "commands", "options", "menu", "guide", "tutorial"],
    response: () => `I'm your AI CFO with live access to your financial data. Here's what I can do:\n\n` +
      `💰 **Accounts** — balances, net worth, account details\n` +
      `📊 **Spending** — category breakdown, trends, burn rate\n` +
      `🛡️ **Fraud** — anomaly detection, risk scoring, alerts\n` +
      `💳 **Savings** — rate analysis, goal tracking, tips\n` +
      `🔮 **Predictions** — ML forecasts, trends, projections\n` +
      `📈 **Health** — financial health score, rating breakdown\n` +
      `📋 **Budgets** — category budgets, comparisons, limits\n` +
      `🧾 **Transactions** — history, search, categorization\n` +
      `🔄 **Sync** — latest bank data, refresh status\n` +
      `🎯 **Recommendations** — personalized money tips\n\nJust ask naturally!`,
    category: "general", priority: 50, learnable: false,
  },
  {
    id: "thanks", patterns: ["thanks", "thank you", "appreciate", "helpful", "great", "awesome", "cool"],
    response: () => "You're welcome! Anything else I can help you with? I'm here 24/7 to track your finances.",
    category: "general", priority: 40, learnable: false,
  },
  {
    id: "income", patterns: ["income", "earnings", "salary", "pay", "deposit", "making", "revenue", "incoming"],
    response: (_, ctx) => {
      if (!ctx.monthlyIncome) return "I don't have income data yet. Sync your accounts.";
      return `Your monthly income is **$${Math.round(ctx.monthlyIncome)}** ($${Math.round(ctx.monthlyIncome * 12)}/yr).${ctx.monthlyExpenses ? ` After expenses of $${Math.round(ctx.monthlyExpenses)}/mo, you net $${Math.round(ctx.monthlyIncome - ctx.monthlyExpenses)}/mo.` : ""}`;
    },
    category: "analytics", priority: 55, learnable: false,
  },
  {
    id: "budget_advice", patterns: ["budget tip", "save money", "how to save", "reduce spending", "cut costs", "spend less", "money tip"],
    response: () => `Here are proven strategies:\n\n` +
      `1. **50/30/20 rule** — 50% needs, 30% wants, 20% savings\n` +
      `2. **Audit subscriptions** — cancel unused services\n` +
      `3. **Cook more** — home cooking saves ~60% vs dining out\n` +
      `4. **Pay yourself first** — automate savings on payday\n` +
      `5. **24-hour rule** — wait a day before non-essential purchases\n\n` +
      `Check your Budget page for AI-category suggestions tailored to your spending.`,
    category: "advice", priority: 45, learnable: false,
  },
  {
    id: "subscriptions", patterns: ["subscription", "recurring", "membership", "auto pay", "monthly charge", "sub", "streaming"],
    response: () => "I can help identify recurring charges. Check your transactions for regular payments. Common forgotten subscriptions: streaming services, cloud storage, gym memberships, app subscriptions, and insurance policies. Use the Search page with 'subscription' to find them.",
    category: "analytics", priority: 35, learnable: false,
  },
  {
    id: "transactions", patterns: ["transaction", "recent", "history", "activity", "movement", "charges", "payments"],
    response: (_, ctx) => `You can view all transactions on the **Transactions** page. ${ctx.accountsCount ? `Across your ${ctx.accountsCount} account(s).` : ""} Use the Search page to find specific merchants or amounts.`,
    category: "accounts", priority: 30, learnable: false,
  },
  {
    id: "categories", patterns: ["category", "categories", "group", "type", "classify", "merchant type"],
    response: () => "Transactions are auto-classified into categories using ML pattern matching. The system recognizes 16+ categories: Food & Dining, Housing, Transport, Shopping, Bills, Healthcare, Income, Subscriptions, Travel, Entertainment, and more. Check the Categories page for your breakdown.",
    category: "analytics", priority: 25, learnable: false,
  },
  {
    id: "goals", patterns: ["goal", "target", "objective", "aim", "plan", "saving for"],
    response: () => "You can set savings goals on the **Goals** page. Each goal tracks progress toward a target amount. I can help suggest realistic timelines based on your savings rate.",
    category: "features", priority: 20, learnable: false,
  },
  {
    id: "recommendations", patterns: ["recommend", "suggest", "advise", "what should i do", "optimize", "improve"],
    response: () => "Visit the **Recommendations** page for AI-curated suggestions personalized to your financial data. These are ranked by impact — from canceling duplicates to optimizing credit card usage.",
    category: "advice", priority: 15, learnable: false,
  },
  {
    id: "reports", patterns: ["report", "statement", "summary", "pdf", "download", "export"],
    response: () => "Go to the **Reports** page to download monthly statements, quarterly overviews, tax summaries, and transaction exports in PDF or CSV format.",
    category: "features", priority: 10, learnable: false,
  },
  {
    id: "investments", patterns: ["invest", "stock", "portfolio", "etf", "mutual fund", "retirement", "401k", "ira", "robinhood"],
    response: () => "Investment tracking is available on the Accounts page. While I can show your investment account balances, detailed portfolio analysis is coming soon. For now, I can help optimize your savings rate.",
    category: "features", priority: 8, learnable: false,
  },
  {
    id: "bills", patterns: ["bill", "due", "upcoming", "pay", "payment due", "autopay", "scheduled"],
    response: () => "Check the Dashboard for upcoming bills. Payment scheduling is available on the **Payments** page. I can help you track due dates and set up autopay reminders.",
    category: "features", priority: 12, learnable: false,
  },
  {
    id: "cashflow", patterns: ["cash flow", "runway", "burn rate", "incoming vs outgoing", "net cash", "surplus", "deficit"],
    response: (_, ctx) => {
      if (!ctx.monthlyIncome || !ctx.monthlyExpenses) return "I need income and expense data to analyze cash flow.";
      const net = ctx.monthlyIncome - ctx.monthlyExpenses;
      return `Your monthly cash flow:\n• **In:** $${Math.round(ctx.monthlyIncome)}\n• **Out:** $${Math.round(ctx.monthlyExpenses)}\n• **Net:** ${net >= 0 ? "+" : "-"}$${Math.abs(Math.round(net))}\n\n${net > 0 ? `✅ Positive cash flow of $${Math.round(net)}/mo — that's ${Math.round((net / ctx.monthlyIncome) * 100)}% of income.` : `⚠️ You're spending more than you earn by $${Math.abs(Math.round(net))}/mo. Check the Budget page for cuts.`}`;
    },
    category: "analytics", priority: 68, learnable: false,
  },
  {
    id: "compare", patterns: ["compare", "vs", "versus", "last month", "month over month", "change", "difference", "better or worse"],
    response: () => "The **Insights** page shows month-over-month comparisons for income, expenses, and category spending with trend indicators.",
    category: "analytics", priority: 22, learnable: false,
  },
  {
    id: "largest", patterns: ["largest", "biggest", "most expensive", "top spend", "highest", "max"],
    response: () => "Your largest expenses are visible in the category breakdown on the **Spending** page. Typically Housing, Food & Dining, and Transport are the top categories for most users.",
    category: "analytics", priority: 18, learnable: false,
  },
  {
    id: "notifications", patterns: ["notification", "alert", "remind", "notify", "push", "email"],
    response: () => "You can manage notification preferences in **Settings**. Options include push notifications, email digests, fraud alerts (always on), and bill reminders.",
    category: "system", priority: 5, learnable: false,
  },
  {
    id: "setup", patterns: ["setup", "connect bank", "link account", "add account", "new bank", "start"],
    response: () => "To connect your bank: go to **Settings > Bank Connection** and click **Seed Sandbox** (for demo) or **Sync Now**. The system uses OBIE open banking APIs to pull your accounts, balances, and transactions.",
    category: "system", priority: 3, learnable: false,
  },
  {
    id: "model", patterns: ["how are you built", "technology", "ml model", "ai model", "algorithm", "behind the scenes"],
    response: () => `I'm built with 3 ML engines:\n\n` +
      `1. **Predictor** — Holt-Winters exponential smoothing + linear regression + seasonal decomposition for time-series forecasting\n` +
      `2. **Anomaly Detector** — 8-signal statistical scoring with adaptive per-user thresholds\n` +
      `3. **Classifier** — Pattern-matching merchant → category mapping (16 categories)\n\n` +
      `All models run in-browser/server-side in TypeScript — no external API calls. I learn from your feedback and transaction history.`,
    category: "system", priority: 2, learnable: false,
  },
];

const FALLBACKS: [RegExp, string][] = [
  [/account.*open|open.*account/i, "You can create a new account from the **Accounts** page. Click 'Link Account' — this creates a test account in the bank sandbox via the OBIE POST /accounts endpoint."],
  [/transfer|send|move.*money/, "Payments and transfers are handled on the **Payments** page. I can help review your transaction history but actual transfers go through the payment interface."],
  [/tax/, "Tax reports are available on the **Reports** page. Download monthly statements and annual summaries. For specific tax advice, consult a qualified accountant."],
  [/credit.*score|fico/i, "Your credit score isn't directly available through the app yet. However, healthy financial habits — on-time payments, low credit utilization, diverse accounts — all help build your score over time."],
  [/loan|borrow|mortgage/i, "Loan tracking is available on the Accounts page. I can help you understand your debt-to-income ratio and suggest payoff strategies."],
  [/budget.*create|create.*budget|new budget/i, "Budgets are managed on the **Budget** page. The AI suggests category limits based on your historical spending patterns."],
  [/dark mode|theme|appearance/i, "Theme settings are in **Settings > Appearance**. You can switch between Light, Dark, and System modes."],
  [/security|password|2fa|two.factor/i, "Security settings are in **Settings > Security**. Two-factor authentication is available and recommended."],
];

function findBestIntent(input: string, intents: Intent[]): { intent: Intent; vars: Record<string, string>; score: number } | null {
  const lower = input.toLowerCase();
  let best: { intent: Intent; vars: Record<string, string>; score: number } | null = null;
  for (const intent of intents) {
    for (const pattern of intent.patterns) {
      let score = 0;
      const pWords = pattern.split(" ");
      for (const pw of pWords) {
        if (lower.includes(pw)) score += 1 / pWords.length;
      }
      if (score > 0 && (!best || score > best.score)) {
        best = { intent, vars: { input }, score };
      }
    }
  }
  return best;
}

function generateFallback(input: string): string {
  const lower = input.toLowerCase();
  for (const [pattern, response] of FALLBACKS) {
    if (pattern.test(lower)) return response;
  }
  const learned = chatMemory.findLearned(input);
  if (learned) return learned;
  return `I'm not sure I understand "${input}". Try asking about:\n\n` +
    `💰 "What's my balance?"\n📊 "Where am I spending?"\n🛡️ "Any fraud alerts?"\n💳 "How's my savings?"\n🔮 "Predict my spending"\n📈 "Financial health"\n\nOr say "help" for everything I can do.`;
}

export function processMessage(input: string, context: ChatContext, memory?: ChatMemory): string {
  const mem = memory ?? chatMemory;
  mem.addMessage({ role: "user", content: input, timestamp: Date.now() });
  const best = findBestIntent(input, INTENTS);
  let response: string;
  if (best && best.score > 0.25) {
    const { intent, vars } = best;
    response = typeof intent.response === "function" ? intent.response(vars, context) : intent.response;
  } else {
    response = generateFallback(input);
  }
  mem.addMessage({ role: "assistant", content: response, timestamp: Date.now() });
  return response;
}

export function learnFromFeedback(input: string, correctResponse: string): void {
  chatMemory.learn(input, correctResponse);
}

export function getChatHistory(): Message[] {
  return chatMemory.getAll();
}

export function clearChatHistory(): void {
  chatMemory.clear();
}
