import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAdminDb } from "./db";

const db = () => getAdminDb().then(d => d as any);

export const listWorkflows = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  const { data } = await supabase.from("workflows").select("*").order("created_at", { ascending: false });
  return data ?? [];
});

export const toggleWorkflow = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), enabled: z.boolean() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { error } = await supabase.from("workflows").update({ enabled: data.enabled }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

export const runWorkflow = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { data: workflow } = await supabase.from("workflows").select("runs").eq("id", data.id).single();
    const currentRuns = (workflow?.runs ?? 0) + 1;
    const { error } = await supabase.from("workflows").update({ runs: currentRuns }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

export const createWorkflow = createServerFn({ method: "POST" })
  .validator(z.object({ name: z.string().min(1), trigger: z.string().min(1), action: z.string().min(1), enabled: z.boolean().optional() }))
  .handler(async ({ data }) => {
    const row = { ...data, enabled: data.enabled ?? true, runs: 0 };
    const supabase = await db();
    const uid = process.env.DEMO_USER_ID;
    const { data: created, error } = await supabase
      .from("workflows")
      .insert(uid ? { ...row, user_id: uid } : row)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return created;
  });

export const deleteWorkflow = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { error } = await supabase.from("workflows").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

export const listRules = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  const { data } = await supabase.from("rules").select("id, when_condition, then_action, enabled, created_at").order("created_at", { ascending: false });
  return (data ?? []).map((r: any) => ({ id: r.id, when: r.when_condition, then: r.then_action, enabled: r.enabled }));
});

export const toggleRule = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), enabled: z.boolean() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { error } = await supabase.from("rules").update({ enabled: data.enabled }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

export const createRule = createServerFn({ method: "POST" })
  .validator(z.object({ when: z.string().min(1), then: z.string().min(1), enabled: z.boolean().optional() }))
  // Explicit return type: without it the two branches infer different `id` types
  // and the server-fn serialisation check rejects the union.
  .handler(async ({ data }): Promise<{ id: string; when: string; then: string; enabled: boolean; persisted: boolean }> => {
    const supabase = await db();
    const uid = process.env.DEMO_USER_ID;
    const row = { when_condition: data.when, then_action: data.then, enabled: data.enabled ?? true };
    const { data: created, error } = await supabase
      .from("rules")
      .insert(uid ? { ...row, user_id: uid } : row)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return created;
  });

export const deleteRule = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { error } = await supabase.from("rules").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });
