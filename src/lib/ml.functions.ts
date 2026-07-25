import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { predictNextValue, classifyMerchant, buildCategorySpend, buildMonthlyTimeSeries, detectRecurringTransactions, predictCategorySpending } from "./ml/predictor";
import { analyzeFraudBatch, getFraudStats, dismissAlert } from "./fraud/fraud-detector";
import { scoreBatchPy, reviewAlertPy } from "./fraud/python-client";
import { processMessage, learnFromFeedback, getChatHistory } from "./chat/chat-engine";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { ChatContext } from "./chat/memory";
import type { FraudAlert, FraudStats } from "./fraud/fraud-detector";

export const getPrediction = createServerFn({ method: "POST" })
  .validator(z.object({ values: z.array(z.number()), periods: z.number().optional().default(7) }))
  .handler(async ({ data }) => predictNextValue(data.values, data.periods));

export const categorizeTx = createServerFn({ method: "POST" })
  .validator(z.object({ merchant: z.string(), amount: z.number(), description: z.string().optional().default("") }))
  .handler(async ({ data }) => classifyMerchant(data.merchant, data.description));

export const getCategorySpend = createServerFn({ method: "POST" })
  .validator(z.object({
    transactions: z.array(z.object({ amount: z.number(), merchant: z.string(), description: z.string().optional(), date: z.string() })),
  }))
  .handler(async ({ data }) => buildCategorySpend(data.transactions));

export const getMonthlyTimeSeries = createServerFn({ method: "POST" })
  .validator(z.object({
    transactions: z.array(z.object({ amount: z.number(), date: z.string() })),
    months: z.number().optional().default(12),
  }))
  .handler(async ({ data }) => buildMonthlyTimeSeries(data.transactions, data.months));

export const getRecurringTxns = createServerFn({ method: "POST" })
  .validator(z.object({
    transactions: z.array(z.object({ merchant: z.string(), amount: z.number(), date: z.string() })),
  }))
  .handler(async ({ data }) => detectRecurringTransactions(data.transactions));

export const getCategoryPredictions = createServerFn({ method: "POST" })
  .validator(z.object({
    transactions: z.array(z.object({ amount: z.number(), merchant: z.string(), description: z.string().optional(), date: z.string() })),
  }))
  .handler(async ({ data }) => predictCategorySpending(data.transactions));

export const detectFraud = createServerFn({ method: "POST" })
  .validator(z.object({
    userId: z.string(),
    transactions: z.array(z.object({
      id: z.string().optional(),
      amount: z.number(),
      merchant: z.string(),
      category: z.string().optional(),
      hour: z.number(),
      date: z.string(),
    })),
  }))
  .handler(async ({ data }): Promise<{ alerts: FraudAlert[]; stats: FraudStats; engine: "python" | "typescript" }> => {
    // Python engine is the real scorer; TS detector keeps the page alive if it's down.
    try {
      const py = await scoreBatchPy(data.userId, data.transactions);
      return { alerts: py.alerts, stats: py.stats, engine: "python" };
    } catch (e) {
      console.warn(`[fraud] python engine unavailable (${(e as Error).message}) — using TS fallback. Start it with: npm run fraud`);
      const alerts = analyzeFraudBatch(data.userId, data.transactions);
      return { alerts, stats: getFraudStats(alerts), engine: "typescript" };
    }
  });

export const reviewFraudAlert = createServerFn({ method: "POST" })
  .validator(z.object({
    userId: z.string(),
    alertId: z.string(),
    status: z.enum(["reviewed", "dismissed", "open"]),
  }))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    try {
      const res = await reviewAlertPy(data.userId, data.alertId, data.status);
      return { ok: res.ok };
    } catch {
      if (data.status === "dismissed") dismissAlert(data.userId, data.alertId);
      return { ok: true };
    }
  });

export const chatMessage = createServerFn({ method: "POST" })
  .validator(z.object({
    message: z.string(),
    context: z.object({
      userName: z.string().optional(),
      accountsCount: z.number().optional(),
      monthlyIncome: z.number().optional(),
      monthlyExpenses: z.number().optional(),
      monthlySavings: z.number().optional(),
      savingsRate: z.number().optional(),
      healthScore: z.number().optional(),
      flaggedTxns: z.number().optional(),
      lastSyncAt: z.string().optional(),
    }),
  }))
  .handler(async ({ data }): Promise<{ response: string }> => {
    const ctx: ChatContext = {
      recentMessages: [],
      ...data.context,
    };
    const response = processMessage(data.message, ctx);
    return { response };
  });

export const chatFeedback = createServerFn({ method: "POST" })
  .validator(z.object({ message: z.string(), correctResponse: z.string() }))
  .handler(async ({ data }): Promise<{ success: boolean }> => {
    learnFromFeedback(data.message, data.correctResponse);
    return { success: true };
  });

export const getChatHistoryApi = createServerFn({ method: "GET" }).handler(async () => {
  return getChatHistory();
});

export const storeApiKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ key: z.string(), value: z.string() }))
  .handler(async ({ data, context }): Promise<{ success: boolean }> => {
    const { supabase, userId } = context;
    const { error } = await supabase
      .from("user_settings")
      .upsert(
        { user_id: userId, key: data.key, value: data.value },
        { onConflict: "user_id,key" },
      );
    if (error) throw new Error(`Failed to store setting: ${error.message}`);
    return { success: true };
  });

export const getApiKey = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ key: z.string() }))
  .handler(async ({ data, context }): Promise<{ value: string | null }> => {
    const { supabase, userId } = context;
    const { data: row, error } = await supabase
      .from("user_settings")
      .select("value")
      .eq("user_id", userId)
      .eq("key", data.key)
      .maybeSingle();
    if (error) throw new Error(`Failed to fetch setting: ${error.message}`);
    return { value: row?.value ?? null };
  });
