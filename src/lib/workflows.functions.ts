import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAdminDb } from "./db";
import { planWorkflow, type AutomationContext } from "./automation/engine";
import { validateConfig, type WorkflowConfig } from "./automation/schema";

const db = () => getAdminDb().then(d => d as any);

// The config column is JSONB and older rows predate it, so anything that reads a
// stored automation goes through here rather than trusting the shape.
const conditionSchema = z.object({
  field: z.string(),
  op: z.string(),
  value: z.union([z.string(), z.number()]).optional(),
  value2: z.union([z.string(), z.number()]).optional(),
});
const actionSchema = z.object({
  type: z.string(),
  params: z.record(z.union([z.string(), z.number()])).default({}),
});
const ruleConfigSchema = z.object({
  conditions: z.array(conditionSchema).default([]),
  logic: z.enum(["and", "or"]).default("and"),
  actions: z.array(actionSchema).default([]),
});
const workflowConfigSchema = ruleConfigSchema.extend({
  trigger: z.object({ type: z.string(), params: z.record(z.union([z.string(), z.number()])).default({}) }),
});

function parseConfig<T>(raw: unknown, schema: z.ZodType<T>): T | null {
  if (!raw) return null;
  const parsed = schema.safeParse(typeof raw === "string" ? safeJson(raw) : raw);
  return parsed.success ? parsed.data : null;
}

function safeJson(raw: string): unknown {
  try { return JSON.parse(raw); } catch { return null; }
}

export const listWorkflows = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await db();
  const { data } = await supabase.from("workflows").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((w: any) => ({ ...w, config: parseConfig(w.config, workflowConfigSchema) }));
});

export const toggleWorkflow = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), enabled: z.boolean() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { error } = await supabase.from("workflows").update({ enabled: data.enabled }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

/**
 * Runs a workflow for real: evaluates its trigger and conditions against live
 * data, then applies the effects. `dryRun` stops before anything is written, so
 * the builder and the AI can show the user exactly what would happen first.
 */
export const runWorkflow = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string(), dryRun: z.boolean().optional() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { data: workflow } = await supabase.from("workflows").select("*").eq("id", data.id).single();
    if (!workflow) throw new Error("Workflow not found");

    const config = parseConfig<WorkflowConfig>(workflow.config, workflowConfigSchema as any);
    if (!config) {
      // Pre-config rows have nothing executable — count the run and say so
      // rather than pretending something happened.
      await supabase.from("workflows").update({ runs: (workflow.runs ?? 0) + 1, last_run_at: new Date().toISOString() }).eq("id", data.id);
      return {
        success: true, fired: false, dryRun: !!data.dryRun,
        reason: "This workflow was created before the automation engine and has no steps to run. Re-create it with a trigger and actions.",
        matched: 0, effects: [] as { summary: string; amount?: number }[],
      };
    }

    const ctx = await buildContext(supabase, workflow.user_id);
    const plan = planWorkflow(config, ctx);

    const applied: string[] = [];
    if (plan.fired && !data.dryRun) {
      for (const effect of plan.effects) {
        if (!effect.mutates) continue;
        try {
          await applyEffect(supabase, workflow.user_id, effect);
          applied.push(effect.summary);
        } catch (e: any) {
          applied.push(`FAILED — ${effect.summary}: ${e?.message ?? "unknown error"}`);
        }
      }
      await supabase.from("workflows").update({
        runs: (workflow.runs ?? 0) + 1,
        last_run_at: new Date().toISOString(),
      }).eq("id", data.id);
    }

    // Best-effort history; a missing table must not fail the run.
    try {
      await supabase.from("workflow_runs").insert({
        user_id: workflow.user_id, workflow_id: data.id, fired: plan.fired,
        reason: plan.reason, matched: plan.matchCount, effects: plan.effects, dry_run: !!data.dryRun,
      });
    } catch { /* history is optional */ }

    return {
      success: true,
      fired: plan.fired,
      dryRun: !!data.dryRun,
      reason: plan.reason,
      matched: plan.matchCount,
      totalAmount: plan.totalAmount,
      effects: plan.effects,
      applied,
    };
  });

/**
 * Pulls the live data the engine evaluates against.
 *
 * Transactions and accounts come from the same snapshot the rest of the app
 * reads — it already merges the OBIE bank feed with manual payments, resolves
 * the debit/credit sign and attaches risk scores. Querying the raw tables here
 * would mean re-deriving all of that, and getting it subtly different.
 */
async function buildContext(supabase: any, userId: string | null): Promise<AutomationContext> {
  const { getBankSnapshot } = await import("./live.functions");
  const snap: any = await getBankSnapshot().catch(() => ({ ok: false }));

  const scope = (q: any) => (userId ? q.eq("user_id", userId) : q);
  const [budgets, goals] = await Promise.all([
    scope(supabase.from("budgets").select("category, monthly")).then((r: any) => r.data ?? []).catch(() => []),
    scope(supabase.from("savings_goals").select("id, name, saved, target")).then((r: any) => r.data ?? []).catch(() => []),
  ]);

  return {
    transactions: snap.ok
      ? (snap.transactions ?? []).map((t: any) => ({
          id: t.id,
          date: t.date ?? new Date().toISOString(),
          merchant: t.merchant ?? "",
          amount: Number(t.amount ?? 0),
          category: t.category ?? "",
          risk: Number(t.risk ?? 0),
          accountId: t.accountId,
          isSubscription: !!t.isSubscription,
        }))
      : [],
    accounts: snap.ok
      ? (snap.accounts ?? []).map((a: any) => ({ id: a.id, name: a.name ?? "", type: a.type ?? "", balance: Number(a.balance ?? 0) }))
      : [],
    budgets: budgets.map((b: any) => ({ category: b.category, monthly: Number(b.monthly ?? 0) })),
    goals: goals.map((g: any) => ({ id: g.id, name: g.name, saved: Number(g.saved ?? 0), target: Number(g.target ?? 0) })),
    now: new Date(),
  };
}

/** Turns one planned effect into a real write. */
async function applyEffect(supabase: any, userId: string | null, effect: { action: string; amount?: number; target?: string; summary: string }): Promise<void> {
  switch (effect.action) {
    case "roundUpToGoal":
    case "transferToGoal":
    case "transferPercentToGoal": {
      const amount = Number(effect.amount ?? 0);
      if (amount <= 0) return;
      const { data: goal } = await supabase.from("savings_goals").select("id, saved, target").ilike("name", effect.target ?? "").maybeSingle();
      if (!goal) throw new Error(`no savings goal named "${effect.target}"`);
      const next = Math.min(Number(goal.target ?? 0), Number(goal.saved ?? 0) + amount);
      const { error } = await supabase.from("savings_goals").update({ saved: next }).eq("id", goal.id);
      if (error) throw new Error(error.message);
      return;
    }
    case "setBudget": {
      const row: Record<string, unknown> = { category: effect.target, monthly: Number(effect.amount ?? 0) };
      if (userId) row.user_id = userId;
      const { error } = await supabase.from("budgets").upsert(row, { onConflict: "user_id,category" });
      if (error) throw new Error(error.message);
      return;
    }
    case "adjustBudget": {
      const { data: budget } = await supabase.from("budgets").select("id, monthly").eq("category", effect.target).maybeSingle();
      if (!budget) throw new Error(`no budget for "${effect.target}"`);
      const pct = Number(String(effect.summary).match(/by (-?\d+(?:\.\d+)?)%/)?.[1] ?? 0);
      const next = Math.max(0, Number(budget.monthly ?? 0) * (1 + pct / 100));
      const { error } = await supabase.from("budgets").update({ monthly: Math.round(next) }).eq("id", budget.id);
      if (error) throw new Error(error.message);
      return;
    }
    case "alert":
    case "notify": {
      const row: Record<string, unknown> = { kind: "automation", title: "Automation", body: effect.summary, read: false };
      if (userId) row.user_id = userId;
      const { error } = await supabase.from("notifications").insert(row);
      if (error) throw new Error(error.message);
      return;
    }
    default:
      return; // labelling actions have no server-side write
  }
}

export const createWorkflow = createServerFn({ method: "POST" })
  .validator(z.object({
    name: z.string().min(1),
    trigger: z.string().min(1),
    action: z.string().min(1),
    enabled: z.boolean().optional(),
    config: workflowConfigSchema.optional(),
  }))
  .handler(async ({ data }) => {
    if (data.config) {
      const errors = validateConfig(data.config as any);
      if (errors.length) throw new Error(errors.join("; "));
    }
    const row = {
      name: data.name, trigger: data.trigger, action: data.action,
      enabled: data.enabled ?? true, runs: 0,
      ...(data.config ? { config: data.config } : {}),
    };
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
  const { data } = await supabase.from("rules").select("id, when_condition, then_action, enabled, config, created_at").order("created_at", { ascending: false });
  return (data ?? []).map((r: any) => ({
    id: r.id, when: r.when_condition, then: r.then_action, enabled: r.enabled,
    config: parseConfig(r.config, ruleConfigSchema),
  }));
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
  .validator(z.object({
    when: z.string().min(1),
    then: z.string().min(1),
    enabled: z.boolean().optional(),
    config: ruleConfigSchema.optional(),
  }))
  // Explicit return type: without it the two branches infer different `id` types
  // and the server-fn serialisation check rejects the union.
  .handler(async ({ data }): Promise<{ id: string; when: string; then: string; enabled: boolean; persisted: boolean }> => {
    if (data.config) {
      const errors = validateConfig(data.config as any);
      if (errors.length) throw new Error(errors.join("; "));
    }
    const supabase = await db();
    const uid = process.env.DEMO_USER_ID;
    const row = {
      when_condition: data.when, then_action: data.then, enabled: data.enabled ?? true,
      ...(data.config ? { config: data.config } : {}),
    };
    const { data: created, error } = await supabase
      .from("rules")
      .insert(uid ? { ...row, user_id: uid } : row)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return created;
  });

/**
 * Evaluates a rule config against the user's real transactions without saving
 * anything — powers the "this matches 14 of your transactions" preview in the
 * builder and the same answer when the AI proposes a rule.
 */
export const previewRule = createServerFn({ method: "POST" })
  .validator(z.object({ config: ruleConfigSchema, limit: z.number().min(1).max(50).optional() }))
  .handler(async ({ data }) => {
    const errors = validateConfig(data.config as any);
    if (errors.length) return { ok: false as const, errors, matchCount: 0, totalAmount: 0, samples: [], effects: [] };

    const supabase = await db();
    const ctx = await buildContext(supabase, process.env.DEMO_USER_ID ?? null);
    const { planRule } = await import("./automation/engine");
    const plan = planRule(data.config as any, ctx.transactions);
    return {
      ok: true as const,
      errors: [] as string[],
      matchCount: plan.matchCount,
      totalAmount: plan.totalAmount,
      scanned: ctx.transactions.length,
      samples: plan.matched.slice(0, data.limit ?? 8).map((t) => ({
        date: t.date?.slice(0, 10), merchant: t.merchant, amount: t.amount, category: t.category,
      })),
      effects: plan.effects,
    };
  });

export const deleteRule = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const supabase = await db();
    const { error } = await supabase.from("rules").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });
