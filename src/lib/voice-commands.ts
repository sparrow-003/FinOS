// Turns a spoken sentence into an action.
//
// Two reasons this exists rather than sending everything to the LLM:
//   1. It works with no API key and no internet — "open my transactions" should
//      never depend on a remote model.
//   2. Navigation and control ("stop", "dark mode", "export") are faster and more
//      reliable as direct matches than as a tool-call round trip.
//
// Anything not matched here falls through to the agent, which has 26 tools.

import { executeTool } from "./chat/tools";

export type VoiceAction =
  | { kind: "navigate"; to: string; say: string }
  | { kind: "tool"; tool: string; args: Record<string, unknown>; say: string }
  | { kind: "control"; control: "stop" | "mute" | "unmute" | "help"; say: string }
  | { kind: "none" };

/** Spoken numbers the recogniser sometimes returns as words. */
const WORD_NUMBERS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  hundred: 100, thousand: 1000,
};

/** Pulls an amount out of "five hundred pounds", "£1,200", "1200". */
export function parseAmount(text: string): number | null {
  const digits = text.match(/(?:[£$€₹]\s*)?(\d[\d,]*(?:\.\d+)?)\s*(k|thousand)?/i);
  if (digits) {
    let value = Number.parseFloat(digits[1].replace(/,/g, ""));
    if (digits[2]) value *= 1000;
    if (Number.isFinite(value)) return value;
  }
  // "five hundred" / "two thousand"
  const words = text.toLowerCase().match(/\b(\w+)\s+(hundred|thousand)\b/);
  if (words && WORD_NUMBERS[words[1]] !== undefined) {
    return WORD_NUMBERS[words[1]] * WORD_NUMBERS[words[2]];
  }
  for (const [word, value] of Object.entries(WORD_NUMBERS)) {
    if (new RegExp(`\\b${word}\\b`, "i").test(text)) return value;
  }
  return null;
}

// Route names as people say them. Order matters — longer phrases first so
// "income vs expense" isn't swallowed by "income".
const ROUTES: [RegExp, string, string][] = [
  [/\b(income (vs|versus) expense|income and expense)\b/, "/income", "Opening income versus expense"],
  [/\b(cash ?flow|forecast)\b/, "/cashflow", "Opening cash flow"],
  [/\b(financial health|health score|my health)\b/, "/health", "Opening financial health"],
  [/\b(spending analysis|spending|where.*money go)\b/, "/spending", "Opening spending analysis"],
  [/\b(fraud|security|suspicious|anomal)\w*\b/, "/fraud", "Opening fraud detection"],
  [/\b(transaction|history|statement)s?\b/, "/transactions", "Opening your transaction history"],
  [/\b(categor)\w*\b/, "/categories", "Opening categories"],
  [/\b(balance)s?\b/, "/balances", "Opening balances"],
  [/\b(account)s?\b/, "/accounts", "Opening your accounts"],
  [/\b(budget)\w*\b/, "/budget", "Opening the budget planner"],
  [/\b(goal|saving)s?\b/, "/goals", "Opening savings goals"],
  [/\b(automation|workflow)s?\b/, "/automation", "Opening automation"],
  [/\brules?\b/, "/rules", "Opening rules"],
  [/\b(payment|transfer|pay)\w*\b/, "/payments", "Opening payments"],
  [/\b(notification|alert)s?\b/, "/notifications", "Opening notifications"],
  [/\b(report|export|download)s?\b/, "/reports", "Opening reports"],
  [/\b(recommendation|advice|coach)\w*\b/, "/recommendations", "Opening recommendations"],
  [/\b(insight)s?\b/, "/insights", "Opening insights"],
  [/\b(setting|preference)s?\b/, "/settings", "Opening settings"],
  [/\b(profile|my details)\b/, "/profile", "Opening your profile"],
  [/\b(dashboard|home|overview|summary)\b/, "/dashboard", "Opening your dashboard"],
  [/\b(search)\b/, "/search", "Opening search"],
  [/\b(assistant|chat)\b/, "/assistant", "Opening the assistant"],
];

const CATEGORIES = [
  "groceries", "dining", "fuel", "shopping", "entertainment", "utilities",
  "rent", "salary", "transfer", "subscription", "health", "travel",
  "education", "investment",
];

/**
 * Matches a spoken sentence to an action. Returns `{ kind: "none" }` when the
 * caller should hand the text to the AI agent instead.
 */
export function matchVoiceCommand(raw: string): VoiceAction {
  const text = raw.trim().toLowerCase().replace(/[.,!?]+$/, "");
  if (!text) return { kind: "none" };

  // --- control -------------------------------------------------------------
  if (/^(stop|quiet|silence|shut up|be quiet|cancel)$/.test(text)) {
    return { kind: "control", control: "stop", say: "" };
  }
  if (/\b(stop (talking|speaking)|mute yourself|don'?t speak)\b/.test(text)) {
    return { kind: "control", control: "mute", say: "Voice replies off." };
  }
  if (/\b(speak to me|start (talking|speaking)|unmute|read.*aloud from now)\b/.test(text)) {
    return { kind: "control", control: "unmute", say: "Voice replies on." };
  }
  if (/\b(what can you do|help me|voice commands|what can i say)\b/.test(text)) {
    return { kind: "control", control: "help", say: "" };
  }

  // --- appearance ----------------------------------------------------------
  const darkMode = /\b(dark mode|night mode|go dark)\b/.test(text);
  const lightMode = /\b(light mode|day mode|go light)\b/.test(text);
  if (darkMode || lightMode) {
    return {
      kind: "tool",
      tool: "updatePreferences",
      args: { theme: darkMode ? "dark" : "light" },
      say: darkMode ? "Switching to dark mode." : "Switching to light mode.",
    };
  }
  const currency = text.match(/\b(?:currency|switch|change).*\b(usd|dollars?|eur|euros?|gbp|pounds?|inr|rupees?)\b/);
  if (currency) {
    const map: Record<string, string> = {
      usd: "USD", dollar: "USD", dollars: "USD",
      eur: "EUR", euro: "EUR", euros: "EUR",
      gbp: "GBP", pound: "GBP", pounds: "GBP",
      inr: "INR", rupee: "INR", rupees: "INR",
    };
    const code = map[currency[1]] ?? "GBP";
    return { kind: "tool", tool: "updatePreferences", args: { currency: code }, say: `Switching to ${code}.` };
  }

  // --- create a savings goal ----------------------------------------------
  // "create a goal called holiday for 2000" / "add a savings goal holiday 2000"
  const goal = text.match(/\b(?:create|add|make|new|start)\b.*\bgoal\b(?:\s+(?:called|named|for)\s+)?(.*)/);
  if (goal) {
    const rest = goal[1] ?? "";
    const amount = parseAmount(rest);
    const name = rest
      .replace(/[£$€₹]?\s*\d[\d,]*(\.\d+)?\s*(k|thousand|pounds?|dollars?|euros?|rupees?)?/gi, "")
      .replace(/\b(of|for|worth|target|by|with)\b/g, "")
      .trim()
      .replace(/\s+/g, " ");
    if (name && amount) {
      const pretty = name.replace(/\b\w/g, (c) => c.toUpperCase());
      return {
        kind: "tool",
        tool: "createGoal",
        args: { name: pretty, target: amount, emoji: "🎯" },
        say: `Creating a goal called ${pretty} with a target of ${amount}.`,
      };
    }
    return { kind: "navigate", to: "/goals", say: "Opening savings goals so you can set the details." };
  }

  // --- queries answered from tools ----------------------------------------
  // Spending is checked before net worth: "how much have I spent" would otherwise
  // be caught by the balance pattern and answered with the wrong figure.
  if (/\bspen[dt]\b|\bspending\b|\boutgoings?\b/.test(text)) {
    const category = CATEGORIES.find((c) => text.includes(c));
    if (category || /\bhow much\b|\bwhat did i\b|\btotal\b/.test(text)) {
      return {
        kind: "tool",
        tool: category ? "getTransactions" : "getSpendByCategory",
        args: category ? { category, limit: 50 } : {},
        say: "",
      };
    }
  }
  if (/\b(net worth|total balance|my balance|how much (money )?(do i |have i )?(have|got))\b/.test(text)) {
    return { kind: "tool", tool: "getAnalytics", args: {}, say: "" };
  }
  if (/\b(fraud alert|any fraud|suspicious|flagged)\b/.test(text) && /\b(any|show|read|what|list|check)\b/.test(text)) {
    return { kind: "tool", tool: "getFraudAlerts", args: {}, say: "" };
  }
  if (/\b(subscription)s?\b/.test(text) && /\b(list|show|what|read|my)\b/.test(text)) {
    return { kind: "tool", tool: "getTransactions", args: { category: "subscription", limit: 30 }, say: "" };
  }
  if (/\b(read|what are|list|show)\b.*\b(goal)s?\b/.test(text)) {
    return { kind: "tool", tool: "getGoals", args: {}, say: "" };
  }
  if (/\b(unread|notification)s?\b/.test(text) && /\b(any|read|show|what|list)\b/.test(text)) {
    return { kind: "tool", tool: "getNotifications", args: {}, say: "" };
  }
  if (/\b(forecast|next month|predict)\b/.test(text)) {
    return { kind: "tool", tool: "getCashflowForecast", args: {}, say: "" };
  }

  // --- navigation (last, so specific commands win) -------------------------
  const wantsNavigation = /\b(open|show|go to|take me|navigate|switch to|view|see|display|bring up)\b/.test(text);
  if (wantsNavigation) {
    for (const [pattern, to, say] of ROUTES) {
      if (pattern.test(text)) return { kind: "navigate", to, say };
    }
  }

  return { kind: "none" };
}

export const VOICE_HELP = [
  "Open my transactions",
  "Show fraud alerts",
  "What's my net worth?",
  "How much did I spend on groceries?",
  "Create a goal called Holiday for 2000",
  "Read my goals",
  "Switch to dark mode",
  "Change currency to euros",
  "Stop",
];

/** Runs a matched tool action and returns the spoken/printed result. */
export async function runVoiceTool(action: Extract<VoiceAction, { kind: "tool" }>): Promise<string> {
  const result = await executeTool(action.tool, action.args);
  return result;
}
