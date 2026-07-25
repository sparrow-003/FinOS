import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAdminDb } from "./db";

const db = () => getAdminDb().then(d => d as any);

const PAYMENT_CATEGORIES = [
  "payment", "transfer", "goods", "services", "bills", "rent", "groceries",
  "dining", "entertainment", "transport", "health", "education", "other",
] as const;

export const makeTransaction = createServerFn({ method: "POST" })
  .validator(z.object({
    merchant: z.string().min(1),
    amount: z.number().positive(),
    category: z.enum(PAYMENT_CATEGORIES).default("payment"),
    reference: z.string().optional(),
    accountId: z.string().optional(),
  }))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { data: row, error } = await supabase.from("payments").insert({
      recipient: data.merchant,
      amount: data.amount,
      reference: data.reference ?? `Manual: ${data.merchant}`,
      currency: "USD",
      status: "completed",
      from_account_id: data.accountId ?? null,
      created_at: new Date().toISOString(),
    }).select().single();
    if (error) throw new Error(error.message);
    return { ...row, category: data.category };
  });

export const createPayment = createServerFn({ method: "POST" })
  .validator(z.object({ recipient: z.string(), amount: z.number(), reference: z.string().optional(), frequency: z.string().optional(), fromAccountId: z.string().optional() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { data: row, error } = await supabase.from("payments").insert({
      recipient: data.recipient, amount: data.amount, reference: data.reference, frequency: data.frequency, from_account_id: data.fromAccountId, currency: "USD", status: "completed",
    }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const listPayments = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  const { data } = await supabase.from("payments").select("*").order("created_at", { ascending: false });
  return data ?? [];
});
