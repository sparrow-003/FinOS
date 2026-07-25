import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAdminDb } from "./db";

const db = () => getAdminDb().then(d => d as any);

export const listGoals = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  if (!supabase) return [];
  const { data } = await supabase.from("savings_goals").select("*").order("created_at", { ascending: false });
  return data ?? [];
});

export const createGoal = createServerFn({ method: "POST" })
  .validator(z.object({ name: z.string(), emoji: z.string(), target: z.number(), deadline: z.string(), saved: z.number().optional() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    if (!supabase) return { id: crypto.randomUUID(), ...data, saved: data.saved ?? 0, auto_contribute: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    const { data: row, error } = await supabase.from("savings_goals").insert({
      name: data.name, emoji: data.emoji, target: data.target, deadline: data.deadline, saved: data.saved ?? 0,
    }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateGoal = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), name: z.string().optional(), emoji: z.string().optional(), target: z.number().optional(), saved: z.number().optional(), deadline: z.string().optional() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    if (!supabase) return data;
    const { data: row, error } = await supabase.from("savings_goals").update(data).eq("id", data.id).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteGoal = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    if (!supabase) return { success: true };
    const { error } = await supabase.from("savings_goals").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

export const contributeToGoal = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), amount: z.number() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    if (!supabase) return { success: true };
    const { data: goal } = await supabase.from("savings_goals").select("saved, target").eq("id", data.id).single();
    if (!goal) throw new Error("Goal not found");
    const newSaved = Math.min(goal.target, (goal.saved ?? 0) + data.amount);
    const { error } = await supabase.from("savings_goals").update({ saved: newSaved }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });
