import { createServerFn } from "@tanstack/react-start";
import { getAdminDb } from "./db";

const db = () => getAdminDb().then(d => d as any);

export const listBudgets = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  if (!supabase) return [];
  const { data } = await supabase.from("budgets").select("category, monthly, icon").order("monthly", { ascending: false });
  return data ?? [];
});
