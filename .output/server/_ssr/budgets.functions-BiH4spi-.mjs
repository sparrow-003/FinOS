import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { a as objectType, i as numberType, s as stringType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-FaP17-KR.mjs";
import { getAdminDb } from "./db-DIefrluV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/budgets.functions-BiH4spi-.js
var db = () => getAdminDb().then((d) => d);
var listBudgets_createServerFn_handler = createServerRpc({
	id: "8537b83f277ac5c78dfc8d90481670888355b090bc859f49ea26e61f8c6cb00b",
	name: "listBudgets",
	filename: "src/lib/budgets.functions.ts"
}, (opts) => listBudgets.__executeServer(opts));
var listBudgets = createServerFn({ method: "GET" }).handler(listBudgets_createServerFn_handler, async () => {
	const supabase = await db();
	if (!supabase) return [];
	const { data } = await supabase.from("budgets").select("id, category, monthly, icon").order("monthly", { ascending: false });
	return data ?? [];
});
var upsertBudget_createServerFn_handler = createServerRpc({
	id: "03938ba93ef842999709e34767b7259440d4fd25f3c2ab899cc607fa8c2e5307",
	name: "upsertBudget",
	filename: "src/lib/budgets.functions.ts"
}, (opts) => upsertBudget.__executeServer(opts));
var upsertBudget = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator(objectType({
	category: stringType().min(1).max(40),
	monthly: numberType().finite().min(0).max(1e6),
	icon: stringType().max(8).optional()
})).handler(upsertBudget_createServerFn_handler, async ({ data, context }) => {
	const { supabase, userId } = context;
	const { data: row, error } = await supabase.from("budgets").upsert({
		user_id: userId,
		category: data.category,
		monthly: data.monthly,
		icon: data.icon ?? "💰"
	}, { onConflict: "user_id,category" }).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var deleteBudget_createServerFn_handler = createServerRpc({
	id: "bfc2bc096cb3e16efc1330dfaa114f668fe0668f3f75bb7f4f173d53d37ccdf0",
	name: "deleteBudget",
	filename: "src/lib/budgets.functions.ts"
}, (opts) => deleteBudget.__executeServer(opts));
var deleteBudget = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator(objectType({ category: stringType().min(1).max(40) })).handler(deleteBudget_createServerFn_handler, async ({ data, context }) => {
	const { supabase, userId } = context;
	const { error } = await supabase.from("budgets").delete().eq("user_id", userId).eq("category", data.category);
	if (error) throw new Error(error.message);
	return { success: true };
});
//#endregion
export { deleteBudget_createServerFn_handler, listBudgets_createServerFn_handler, upsertBudget_createServerFn_handler };
