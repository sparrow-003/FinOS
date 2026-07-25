import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getAdminDb } from "./db";

const db = () => getAdminDb().then(d => d as any);

// ponytail: this read still uses the service-role client like the rest of the
// app's list* functions — it bypasses RLS and is not scoped to a user. Same
// hole exists in goals/workflows/payments/rules; fixing it is a separate,
// app-wide pass onto requireSupabaseAuth, not a chat change.
export const listBudgets = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  if (!supabase) return [];
  const { data } = await supabase.from("budgets").select("id, category, monthly, icon").order("monthly", { ascending: false });
  return data ?? [];
});

// These two write on behalf of whoever is signed in, so they use the
// request-scoped client from requireSupabaseAuth (RLS enforced, real user_id)
// rather than the service-role client the read above shares with the rest of
// the app. See the note in listBudgets.
//
// budgets has UNIQUE(user_id, category), so setting a limit is an upsert — one
// entry point for both "create a budget" and "raise my dining budget".
export const upsertBudget = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({
    category: z.string().min(1).max(40),
    monthly: z.number().finite().min(0).max(1_000_000),
    icon: z.string().max(8).optional(),
  }))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context as { supabase: any; userId: string };
    const { data: row, error } = await supabase
      .from("budgets")
      .upsert(
        { user_id: userId, category: data.category, monthly: data.monthly, icon: data.icon ?? "💰" },
        { onConflict: "user_id,category" },
      )
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteBudget = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(z.object({ category: z.string().min(1).max(40) }))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context as { supabase: any; userId: string };
    const { error } = await supabase
      .from("budgets")
      .delete()
      .eq("user_id", userId)
      .eq("category", data.category);
    if (error) throw new Error(error.message);
    return { success: true };
  });
