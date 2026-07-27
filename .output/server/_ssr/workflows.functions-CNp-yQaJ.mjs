import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { a as objectType, c as unionType, i as numberType, n as booleanType, o as recordType, r as enumType, s as stringType, t as arrayType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
import { getAdminDb } from "./db-DIefrluV.mjs";
import { validateConfig } from "./schema-cxp4VYf3.mjs";
import { r as planWorkflow } from "./engine-DHHg31ys.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/workflows.functions-CNp-yQaJ.js
var db = () => getAdminDb().then((d) => d);
var conditionSchema = objectType({
	field: stringType(),
	op: stringType(),
	value: unionType([stringType(), numberType()]).optional(),
	value2: unionType([stringType(), numberType()]).optional()
});
var actionSchema = objectType({
	type: stringType(),
	params: recordType(unionType([stringType(), numberType()])).default({})
});
var ruleConfigSchema = objectType({
	conditions: arrayType(conditionSchema).default([]),
	logic: enumType(["and", "or"]).default("and"),
	actions: arrayType(actionSchema).default([])
});
var workflowConfigSchema = ruleConfigSchema.extend({ trigger: objectType({
	type: stringType(),
	params: recordType(unionType([stringType(), numberType()])).default({})
}) });
function parseConfig(raw, schema) {
	if (!raw) return null;
	const parsed = schema.safeParse(typeof raw === "string" ? safeJson(raw) : raw);
	return parsed.success ? parsed.data : null;
}
function safeJson(raw) {
	try {
		return JSON.parse(raw);
	} catch {
		return null;
	}
}
var listWorkflows_createServerFn_handler = createServerRpc({
	id: "e9793718171dca0e80a9ed6f479607bda469dfe81c31f1411ca7249491552da8",
	name: "listWorkflows",
	filename: "src/lib/workflows.functions.ts"
}, (opts) => listWorkflows.__executeServer(opts));
var listWorkflows = createServerFn({ method: "GET" }).handler(listWorkflows_createServerFn_handler, async () => {
	const { data } = await (await db()).from("workflows").select("*").order("created_at", { ascending: false });
	return (data ?? []).map((w) => ({
		...w,
		config: parseConfig(w.config, workflowConfigSchema)
	}));
});
var toggleWorkflow_createServerFn_handler = createServerRpc({
	id: "1dd4b723e80b32bad7cddcad74508b797009db0d994fabfafc0963fabf8cec81",
	name: "toggleWorkflow",
	filename: "src/lib/workflows.functions.ts"
}, (opts) => toggleWorkflow.__executeServer(opts));
var toggleWorkflow = createServerFn({ method: "POST" }).validator(objectType({
	id: stringType(),
	enabled: booleanType()
})).handler(toggleWorkflow_createServerFn_handler, async ({ data }) => {
	const { error } = await (await db()).from("workflows").update({ enabled: data.enabled }).eq("id", data.id);
	if (error) throw new Error(error.message);
	return { success: true };
});
var runWorkflow_createServerFn_handler = createServerRpc({
	id: "a72c281e03ea03bb05d2a56f9f338b5a7d2b5b232eefebe234493a040fbc8952",
	name: "runWorkflow",
	filename: "src/lib/workflows.functions.ts"
}, (opts) => runWorkflow.__executeServer(opts));
var runWorkflow = createServerFn({ method: "POST" }).validator(objectType({
	id: stringType(),
	dryRun: booleanType().optional()
})).handler(runWorkflow_createServerFn_handler, async ({ data }) => {
	const supabase = await db();
	const { data: workflow } = await supabase.from("workflows").select("*").eq("id", data.id).single();
	if (!workflow) throw new Error("Workflow not found");
	const config = parseConfig(workflow.config, workflowConfigSchema);
	if (!config) {
		await supabase.from("workflows").update({
			runs: (workflow.runs ?? 0) + 1,
			last_run_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", data.id);
		return {
			success: true,
			fired: false,
			dryRun: !!data.dryRun,
			reason: "This workflow was created before the automation engine and has no steps to run. Re-create it with a trigger and actions.",
			matched: 0,
			effects: []
		};
	}
	const plan = planWorkflow(config, await buildContext(supabase, workflow.user_id));
	const applied = [];
	if (plan.fired && !data.dryRun) {
		for (const effect of plan.effects) {
			if (!effect.mutates) continue;
			try {
				await applyEffect(supabase, workflow.user_id, effect);
				applied.push(effect.summary);
			} catch (e) {
				applied.push(`FAILED — ${effect.summary}: ${e?.message ?? "unknown error"}`);
			}
		}
		await supabase.from("workflows").update({
			runs: (workflow.runs ?? 0) + 1,
			last_run_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", data.id);
	}
	try {
		await supabase.from("workflow_runs").insert({
			user_id: workflow.user_id,
			workflow_id: data.id,
			fired: plan.fired,
			reason: plan.reason,
			matched: plan.matchCount,
			effects: plan.effects,
			dry_run: !!data.dryRun
		});
	} catch {}
	return {
		success: true,
		fired: plan.fired,
		dryRun: !!data.dryRun,
		reason: plan.reason,
		matched: plan.matchCount,
		totalAmount: plan.totalAmount,
		effects: plan.effects,
		applied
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
async function buildContext(supabase, userId) {
	const { getBankSnapshot } = await import("./live.functions-5gPUiPXZ.mjs");
	const snap = await getBankSnapshot().catch(() => ({ ok: false }));
	const scope = (q) => userId ? q.eq("user_id", userId) : q;
	const [budgets, goals] = await Promise.all([scope(supabase.from("budgets").select("category, monthly")).then((r) => r.data ?? []).catch(() => []), scope(supabase.from("savings_goals").select("id, name, saved, target")).then((r) => r.data ?? []).catch(() => [])]);
	return {
		transactions: snap.ok ? (snap.transactions ?? []).map((t) => ({
			id: t.id,
			date: t.date ?? (/* @__PURE__ */ new Date()).toISOString(),
			merchant: t.merchant ?? "",
			amount: Number(t.amount ?? 0),
			category: t.category ?? "",
			risk: Number(t.risk ?? 0),
			accountId: t.accountId,
			isSubscription: !!t.isSubscription
		})) : [],
		accounts: snap.ok ? (snap.accounts ?? []).map((a) => ({
			id: a.id,
			name: a.name ?? "",
			type: a.type ?? "",
			balance: Number(a.balance ?? 0)
		})) : [],
		budgets: budgets.map((b) => ({
			category: b.category,
			monthly: Number(b.monthly ?? 0)
		})),
		goals: goals.map((g) => ({
			id: g.id,
			name: g.name,
			saved: Number(g.saved ?? 0),
			target: Number(g.target ?? 0)
		})),
		now: /* @__PURE__ */ new Date()
	};
}
/** Turns one planned effect into a real write. */
async function applyEffect(supabase, userId, effect) {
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
			const row = {
				category: effect.target,
				monthly: Number(effect.amount ?? 0)
			};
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
			const row = {
				kind: "automation",
				title: "Automation",
				body: effect.summary,
				read: false
			};
			if (userId) row.user_id = userId;
			const { error } = await supabase.from("notifications").insert(row);
			if (error) throw new Error(error.message);
			return;
		}
		default: return;
	}
}
var createWorkflow_createServerFn_handler = createServerRpc({
	id: "2b5ce62b75ce7cce0c68f3e52423470f6a55d7d1ff7f6cc6368316e35b2a82ad",
	name: "createWorkflow",
	filename: "src/lib/workflows.functions.ts"
}, (opts) => createWorkflow.__executeServer(opts));
var createWorkflow = createServerFn({ method: "POST" }).validator(objectType({
	name: stringType().min(1),
	trigger: stringType().min(1),
	action: stringType().min(1),
	enabled: booleanType().optional(),
	config: workflowConfigSchema.optional()
})).handler(createWorkflow_createServerFn_handler, async ({ data }) => {
	if (data.config) {
		const errors = validateConfig(data.config);
		if (errors.length) throw new Error(errors.join("; "));
	}
	const row = {
		name: data.name,
		trigger: data.trigger,
		action: data.action,
		enabled: data.enabled ?? true,
		runs: 0,
		...data.config ? { config: data.config } : {}
	};
	const supabase = await db();
	const uid = processModule.env.DEMO_USER_ID;
	const { data: created, error } = await supabase.from("workflows").insert(uid ? {
		...row,
		user_id: uid
	} : row).select().single();
	if (error) throw new Error(error.message);
	return created;
});
var deleteWorkflow_createServerFn_handler = createServerRpc({
	id: "a3760f42bde32535c4dd2248830f4a6d7ee7bf9e84533cd04784e6d3e6fda87d",
	name: "deleteWorkflow",
	filename: "src/lib/workflows.functions.ts"
}, (opts) => deleteWorkflow.__executeServer(opts));
var deleteWorkflow = createServerFn({ method: "POST" }).validator(objectType({ id: stringType() })).handler(deleteWorkflow_createServerFn_handler, async ({ data }) => {
	const { error } = await (await db()).from("workflows").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { success: true };
});
var listRules_createServerFn_handler = createServerRpc({
	id: "e37cdf0e95d8def2becc65943536538017db6db01fc541511e0503dc2432eba6",
	name: "listRules",
	filename: "src/lib/workflows.functions.ts"
}, (opts) => listRules.__executeServer(opts));
var listRules = createServerFn({ method: "GET" }).handler(listRules_createServerFn_handler, async () => {
	const { data } = await (await db()).from("rules").select("id, when_condition, then_action, enabled, config, created_at").order("created_at", { ascending: false });
	return (data ?? []).map((r) => ({
		id: r.id,
		when: r.when_condition,
		then: r.then_action,
		enabled: r.enabled,
		config: parseConfig(r.config, ruleConfigSchema)
	}));
});
var toggleRule_createServerFn_handler = createServerRpc({
	id: "0baa95f36446222e1e26b524c3be06f32191d6e89048086f1eef17c95999523a",
	name: "toggleRule",
	filename: "src/lib/workflows.functions.ts"
}, (opts) => toggleRule.__executeServer(opts));
var toggleRule = createServerFn({ method: "POST" }).validator(objectType({
	id: stringType(),
	enabled: booleanType()
})).handler(toggleRule_createServerFn_handler, async ({ data }) => {
	const { error } = await (await db()).from("rules").update({ enabled: data.enabled }).eq("id", data.id);
	if (error) throw new Error(error.message);
	return { success: true };
});
var createRule_createServerFn_handler = createServerRpc({
	id: "4285b591f4ff18cedda6b1fc720c54fe6a88f5f0aaa0d6dee0c21e07d759331d",
	name: "createRule",
	filename: "src/lib/workflows.functions.ts"
}, (opts) => createRule.__executeServer(opts));
var createRule = createServerFn({ method: "POST" }).validator(objectType({
	when: stringType().min(1),
	then: stringType().min(1),
	enabled: booleanType().optional(),
	config: ruleConfigSchema.optional()
})).handler(createRule_createServerFn_handler, async ({ data }) => {
	if (data.config) {
		const errors = validateConfig(data.config);
		if (errors.length) throw new Error(errors.join("; "));
	}
	const supabase = await db();
	const uid = processModule.env.DEMO_USER_ID;
	const row = {
		when_condition: data.when,
		then_action: data.then,
		enabled: data.enabled ?? true,
		...data.config ? { config: data.config } : {}
	};
	const { data: created, error } = await supabase.from("rules").insert(uid ? {
		...row,
		user_id: uid
	} : row).select().single();
	if (error) throw new Error(error.message);
	return created;
});
var previewRule_createServerFn_handler = createServerRpc({
	id: "fc06852b2405f05f92e0952bbce68d5861d63f7d95296d7d17b1bf7cc5f8c039",
	name: "previewRule",
	filename: "src/lib/workflows.functions.ts"
}, (opts) => previewRule.__executeServer(opts));
var previewRule = createServerFn({ method: "POST" }).validator(objectType({
	config: ruleConfigSchema,
	limit: numberType().min(1).max(50).optional()
})).handler(previewRule_createServerFn_handler, async ({ data }) => {
	const errors = validateConfig(data.config);
	if (errors.length) return {
		ok: false,
		errors,
		matchCount: 0,
		totalAmount: 0,
		samples: [],
		effects: []
	};
	const ctx = await buildContext(await db(), processModule.env.DEMO_USER_ID ?? null);
	const { planRule } = await import("./engine-DHHg31ys.mjs").then((n) => n.t).then((n) => n.t);
	const plan = planRule(data.config, ctx.transactions);
	return {
		ok: true,
		errors: [],
		matchCount: plan.matchCount,
		totalAmount: plan.totalAmount,
		scanned: ctx.transactions.length,
		samples: plan.matched.slice(0, data.limit ?? 8).map((t) => ({
			date: t.date?.slice(0, 10),
			merchant: t.merchant,
			amount: t.amount,
			category: t.category
		})),
		effects: plan.effects
	};
});
var deleteRule_createServerFn_handler = createServerRpc({
	id: "68434e7c8eacd436f5844f7290ed25ba802bee429fe81b68c46b9c07a71efbd2",
	name: "deleteRule",
	filename: "src/lib/workflows.functions.ts"
}, (opts) => deleteRule.__executeServer(opts));
var deleteRule = createServerFn({ method: "POST" }).validator(objectType({ id: stringType() })).handler(deleteRule_createServerFn_handler, async ({ data }) => {
	const { error } = await (await db()).from("rules").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { success: true };
});
//#endregion
export { createRule_createServerFn_handler, createWorkflow_createServerFn_handler, deleteRule_createServerFn_handler, deleteWorkflow_createServerFn_handler, listRules_createServerFn_handler, listWorkflows_createServerFn_handler, previewRule_createServerFn_handler, runWorkflow_createServerFn_handler, toggleRule_createServerFn_handler, toggleWorkflow_createServerFn_handler };
