import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { a as objectType, i as numberType, s as stringType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
import { getAdminDb } from "./db-DIefrluV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/goals.functions-C9zXMSGf.js
var db = () => getAdminDb().then((d) => d);
var listGoals_createServerFn_handler = createServerRpc({
	id: "bd97e917a1c30e756911ff3602dd56ac657e8aeae33f4bcfb0ab41483a922bb0",
	name: "listGoals",
	filename: "src/lib/goals.functions.ts"
}, (opts) => listGoals.__executeServer(opts));
var listGoals = createServerFn({ method: "GET" }).handler(listGoals_createServerFn_handler, async () => {
	const supabase = await db();
	if (!supabase) return [];
	const { data } = await supabase.from("savings_goals").select("*").order("created_at", { ascending: false });
	return data ?? [];
});
var createGoal_createServerFn_handler = createServerRpc({
	id: "aaa2eb8dd9a6725807e0f8511ca7f677bb852e14ab46579ab1f4313d501f3e0d",
	name: "createGoal",
	filename: "src/lib/goals.functions.ts"
}, (opts) => createGoal.__executeServer(opts));
var createGoal = createServerFn({ method: "POST" }).validator(objectType({
	name: stringType(),
	emoji: stringType(),
	target: numberType(),
	deadline: stringType(),
	saved: numberType().optional()
})).handler(createGoal_createServerFn_handler, async ({ data }) => {
	const supabase = await db();
	if (!supabase) return {
		id: crypto.randomUUID(),
		...data,
		saved: data.saved ?? 0,
		auto_contribute: 0,
		created_at: (/* @__PURE__ */ new Date()).toISOString(),
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	const { data: row, error } = await supabase.from("savings_goals").insert({
		name: data.name,
		emoji: data.emoji,
		target: data.target,
		deadline: data.deadline,
		saved: data.saved ?? 0
	}).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var updateGoal_createServerFn_handler = createServerRpc({
	id: "459fac5eaf70fca4736acda6cdcd069e5ea89a7a1d84817156a9c93ecde0715b",
	name: "updateGoal",
	filename: "src/lib/goals.functions.ts"
}, (opts) => updateGoal.__executeServer(opts));
var updateGoal = createServerFn({ method: "POST" }).validator(objectType({
	id: stringType(),
	name: stringType().optional(),
	emoji: stringType().optional(),
	target: numberType().optional(),
	saved: numberType().optional(),
	deadline: stringType().optional()
})).handler(updateGoal_createServerFn_handler, async ({ data }) => {
	const supabase = await db();
	if (!supabase) return data;
	const { data: row, error } = await supabase.from("savings_goals").update(data).eq("id", data.id).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var deleteGoal_createServerFn_handler = createServerRpc({
	id: "75750db5ecbc0d21a03c50506725658e36896091de7468d26b2c8e178ada5213",
	name: "deleteGoal",
	filename: "src/lib/goals.functions.ts"
}, (opts) => deleteGoal.__executeServer(opts));
var deleteGoal = createServerFn({ method: "POST" }).validator(objectType({ id: stringType() })).handler(deleteGoal_createServerFn_handler, async ({ data }) => {
	const supabase = await db();
	if (!supabase) return { success: true };
	const { error } = await supabase.from("savings_goals").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { success: true };
});
var contributeToGoal_createServerFn_handler = createServerRpc({
	id: "373df960a73fc5be0f52c52dffbbc0ddcf8701ed840679e15fbf5f2e928de9d8",
	name: "contributeToGoal",
	filename: "src/lib/goals.functions.ts"
}, (opts) => contributeToGoal.__executeServer(opts));
var contributeToGoal = createServerFn({ method: "POST" }).validator(objectType({
	id: stringType(),
	amount: numberType()
})).handler(contributeToGoal_createServerFn_handler, async ({ data }) => {
	const supabase = await db();
	if (!supabase) return { success: true };
	const { data: goal } = await supabase.from("savings_goals").select("saved, target").eq("id", data.id).single();
	if (!goal) throw new Error("Goal not found");
	const newSaved = Math.min(goal.target, (goal.saved ?? 0) + data.amount);
	const { error } = await supabase.from("savings_goals").update({ saved: newSaved }).eq("id", data.id);
	if (error) throw new Error(error.message);
	return { success: true };
});
//#endregion
export { contributeToGoal_createServerFn_handler, createGoal_createServerFn_handler, deleteGoal_createServerFn_handler, listGoals_createServerFn_handler, updateGoal_createServerFn_handler };
