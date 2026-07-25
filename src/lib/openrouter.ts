const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "google/gemini-2.0-flash-exp:free";

import type { AIResponse, ChartSpec, MetricSpec } from "@/lib/chat-engine";

export type OpenRouterMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_call_id?: string;
  tool_calls?: {
    id: string;
    type: "function";
    function: { name: string; arguments: string };
  }[];
};

export type ToolDefinition = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: {
      type: "object";
      properties: Record<string, unknown>;
      required?: string[];
    };
  };
};

type OpenRouterRequest = {
  model: string;
  messages: OpenRouterMessage[];
  max_tokens?: number;
  temperature?: number;
  tools?: ToolDefinition[];
  tool_choice?: "auto" | "none" | "required";
  stream?: boolean;
};

type OpenRouterResponse = {
  id: string;
  choices: {
    message: {
      role: string;
      content: string | null;
      tool_calls?: {
        id: string;
        type: "function";
        function: { name: string; arguments: string };
      }[];
    };
    finish_reason: string;
  }[];
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
};

export type LLMResult =
  | { type: "text"; content: string }
  | { type: "tool_calls"; calls: { id: string; name: string; args: Record<string, unknown> }[] };

export type CallOptions = {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  tools?: ToolDefinition[];
  /** Receives text as it arrives. Providing this switches on streaming. */
  onToken?: (chunk: string, soFar: string) => void;
  signal?: AbortSignal;
};

function requestBody(messages: OpenRouterMessage[], options: CallOptions | undefined, stream: boolean): OpenRouterRequest {
  const body: OpenRouterRequest = {
    model: options?.model ?? DEFAULT_MODEL,
    messages,
    max_tokens: options?.maxTokens ?? 4096,
    temperature: options?.temperature ?? 0.7,
  };
  if (options?.tools && options.tools.length > 0) {
    body.tools = options.tools;
    body.tool_choice = "auto";
  }
  if (stream) body.stream = true;
  return body;
}

function headers(apiKey: string): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
    "HTTP-Referer": typeof window !== "undefined" ? window.location.origin : "https://localhost",
    "X-Title": "SOICA finOS",
  };
}

async function failure(res: Response): Promise<never> {
  const raw = await res.text().catch(() => "");
  let detail = raw.slice(0, 300);
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string } };
    detail = parsed.error?.message ?? detail;
  } catch { /* keep raw */ }
  throw new Error(`OpenRouter API error (${res.status}): ${detail || res.statusText}`);
}

export async function callOpenRouter(
  apiKey: string,
  messages: OpenRouterMessage[],
  options?: CallOptions,
): Promise<LLMResult> {
  // Streaming is what makes the answer feel instant: the first words land in a few
  // hundred milliseconds instead of after the whole completion.
  if (options?.onToken) {
    try {
      return await streamOpenRouter(apiKey, messages, options);
    } catch (e) {
      // A model or proxy that rejects `stream: true` shouldn't break the chat.
      if ((e as Error).name === "AbortError") throw e;
      console.warn("[openrouter] streaming unavailable, falling back to a single response:", (e as Error).message);
    }
  }

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: headers(apiKey),
    body: JSON.stringify(requestBody(messages, options, false)),
    signal: options?.signal,
  });
  if (!res.ok) await failure(res);

  const data: OpenRouterResponse = await res.json();
  const choice = data.choices?.[0];
  if (!choice) throw new Error("OpenRouter returned empty response");

  if (choice.message.tool_calls && choice.message.tool_calls.length > 0) {
    return {
      type: "tool_calls",
      calls: choice.message.tool_calls.map((tc) => ({
        id: tc.id,
        name: tc.function.name,
        args: safeArgs(tc.function.arguments),
      })),
    };
  }

  const content = choice.message.content ?? "";
  options?.onToken?.(content, content);
  return { type: "text", content };
}

function safeArgs(raw: string): Record<string, unknown> {
  try {
    return JSON.parse(raw || "{}");
  } catch {
    return {};
  }
}

type StreamDelta = {
  choices?: {
    delta?: {
      content?: string | null;
      tool_calls?: { index: number; id?: string; function?: { name?: string; arguments?: string } }[];
    };
    finish_reason?: string | null;
  }[];
};

/**
 * Reads a Server-Sent Events completion. Tool calls stream as fragments that must
 * be reassembled by index — `arguments` arrives a few characters at a time.
 */
async function streamOpenRouter(
  apiKey: string,
  messages: OpenRouterMessage[],
  options: CallOptions,
): Promise<LLMResult> {
  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: { ...headers(apiKey), Accept: "text/event-stream" },
    body: JSON.stringify(requestBody(messages, options, true)),
    signal: options.signal,
  });
  if (!res.ok) await failure(res);
  if (!res.body) throw new Error("No response body to stream");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let text = "";
  const partialCalls = new Map<number, { id: string; name: string; args: string }>();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    // SSE frames are separated by a blank line; keep any trailing partial frame.
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";

    for (const frame of frames) {
      for (const line of frame.split("\n")) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;

        let delta: StreamDelta;
        try {
          delta = JSON.parse(payload);
        } catch {
          continue; // keep-alive comment or split frame
        }

        const choice = delta.choices?.[0];
        const chunk = choice?.delta?.content;
        if (chunk) {
          text += chunk;
          options.onToken?.(chunk, text);
        }

        for (const tc of choice?.delta?.tool_calls ?? []) {
          const slot = partialCalls.get(tc.index) ?? { id: "", name: "", args: "" };
          if (tc.id) slot.id = tc.id;
          if (tc.function?.name) slot.name = tc.function.name;
          if (tc.function?.arguments) slot.args += tc.function.arguments;
          partialCalls.set(tc.index, slot);
        }
      }
    }
  }

  if (partialCalls.size > 0) {
    return {
      type: "tool_calls",
      calls: [...partialCalls.entries()]
        .sort(([a], [b]) => a - b)
        .map(([index, c]) => ({
          id: c.id || `call_${index}`,
          name: c.name,
          args: safeArgs(c.args),
        }))
        .filter((c) => c.name),
    };
  }

  return { type: "text", content: text };
}

export function buildSystemPrompt(context: {
  accountsCount?: number;
  monthlyIncome?: number;
  monthlyExpenses?: number;
  monthlySavings?: number;
  savingsRate?: number;
  healthScore?: number;
  flaggedTxns?: number;
  lastSyncAt?: string;
  userName?: string;
}): string {
  const lines: string[] = [
    `You are an AI financial assistant for SOICA finOS, a personal finance management platform.`,
    `You have FULL access to the user's financial data and can perform ANY action they ask for.`,
    ``,
    `**YOU CAN:**`,
    `- View accounts, transactions, budgets, goals, workflows, rules, notifications`,
    `- Create, update, and delete budgets, goals, rules, workflows`,
    `- Make payments, dismiss notifications, update preferences`,
    `- Analyze spending, detect patterns, provide financial advice`,
    ``,
    `**CRITICAL RULE: Whenever you show financial data, you MUST respond with JSON wrapped in \`\`\`json.**`,
    `The UI needs structured data to render charts and metrics. Never respond with plain text alone when showing numbers.`,
    ``,
    `Format:`,
    "```json",
    `{ "text": "natural language reply",`,
    `  "metrics": [{ "label": "...", "value": 123, "format": "currency|percent|number", "icon": "Wallet|TrendingUp|..." }],`,
    `  "charts": [{ "type": "bar|pie|area|line", "title": "...", "data": [...], "xKey": "...", "yKey": "..." }],`,
    `  "insight": { "type": "tip|warning|achievement", "title": "...", "body": "..." }`,
    "}",
    "```",
    ``,
    `**What to do for each question:**`,
    `- "spending" → call getSpendingBreakdown → respond with bar chart + metrics`,
    `- "balance" → call getBalanceSnapshot → respond with metrics + pie chart`,
    `- "income vs expenses" / "trend" → call getMonthlyTrend → respond with area chart + metrics`,
    `- "budget" → call getBudgetComparison → respond with bar chart (budget vs spent)`,
    `- "dashboard" / "overview" → call getFinancialDashboard → respond with 3-4 charts + insight`,
    `- "fraud" → call getFraudAlerts → respond with warning insight`,
    `- "health" / "analytics" → call getAnalytics → respond with area chart + metrics + insight`,
    `- "cashflow" / "forecast" → call getCashflowForecast → respond with line chart`,
    `- "save" / "goal" → call getGoals → respond with progress metrics`,
    ``,
    `**Example full flow:** User asks "how much did I spend" → call getSpendingBreakdown → get DATA: {categories: [{category, amount}], total} → respond with:`,
    "```json",
    `{ "text": "Here's your spending breakdown. You spent $2,450 across 6 categories.",`,
    `  "metrics": [{ "label": "Total Spent", "value": 2450, "format": "currency", "icon": "Wallet" }],`,
    `  "charts": [{ "type": "pie", "title": "Spending by Category", "data": [{ "category": "Groceries", "amount": 650 }], "xKey": "category", "yKey": "amount" }]`,
    "}",
    "```",
    ``,
    `Current financial context:`,
    `- Linked accounts: ${context.accountsCount ?? "N/A"}`,
    `- Monthly income: $${context.monthlyIncome?.toFixed(0) ?? "N/A"}`,
    `- Monthly expenses: $${context.monthlyExpenses?.toFixed(0) ?? "N/A"}`,
    `- Monthly savings: $${context.monthlySavings?.toFixed(0) ?? "N/A"}`,
    `- Savings rate: ${context.savingsRate != null ? `${(context.savingsRate * 100).toFixed(0)}%` : "N/A"}`,
    `- Financial health score: ${context.healthScore != null ? `${Math.round(context.healthScore)}/100` : "N/A"}`,
    `- Flagged transactions: ${context.flaggedTxns ?? 0}`,
    ``,
    `Rules:`,
    `- Be conversational but concise. Use **bold** for emphasis.`,
    `- Use tools to fetch real data — never invent numbers.`,
    `- After performing an action, confirm what was done.`,
    `- If data is missing, acknowledge it and suggest next steps.`,
  ];
  return lines.join("\n");
}

export function parseAIResponse(raw: string): AIResponse | null {
  let json = raw.trim();

  // Strip  ```json ... ``` or just ``` ... ```
  let codeBlock = json.match(/```(?:json)?\n?([\s\S]*?)\n?```/);
  if (codeBlock) json = codeBlock[1].trim();

  // Try to find the first { ... } block
  const braceBlock = json.match(/\{[\s\S]*\}/);
  if (braceBlock) json = braceBlock[0];

  // Strip trailing commas before } or ] (common model mistake)
  json = json.replace(/,\s*([}\]])/g, "$1");
  // Unquote single-quoted keys (common model mistake)
  json = json.replace(/'/g, '"');

  try {
    const parsed = JSON.parse(json);
    if (typeof parsed.text === "string") {
      const result: AIResponse = { text: parsed.text };
      if (Array.isArray(parsed.metrics)) result.metrics = parsed.metrics;
      if (Array.isArray(parsed.charts)) result.charts = parsed.charts;
      if (Array.isArray(parsed.transactions)) result.transactions = parsed.transactions;
      if (parsed.diagram) result.diagram = parsed.diagram;
      if (parsed.insight) result.insight = parsed.insight;
      return result;
    }
    return null;
  } catch {
    return null;
  }
}


