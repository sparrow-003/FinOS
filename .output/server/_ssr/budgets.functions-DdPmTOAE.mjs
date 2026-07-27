import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Cu-NhTpw.mjs";
import { a as objectType, i as numberType, s as stringType } from "../_libs/zod.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-FaP17-KR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/budgets.functions-DdPmTOAE.js
var listBudgets = createServerFn({ method: "GET" }).handler(createSsrRpc("8537b83f277ac5c78dfc8d90481670888355b090bc859f49ea26e61f8c6cb00b"));
var upsertBudget = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator(objectType({
	category: stringType().min(1).max(40),
	monthly: numberType().finite().min(0).max(1e6),
	icon: stringType().max(8).optional()
})).handler(createSsrRpc("03938ba93ef842999709e34767b7259440d4fd25f3c2ab899cc607fa8c2e5307"));
var deleteBudget = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator(objectType({ category: stringType().min(1).max(40) })).handler(createSsrRpc("bfc2bc096cb3e16efc1330dfaa114f668fe0668f3f75bb7f4f173d53d37ccdf0"));
//#endregion
export { deleteBudget, listBudgets, upsertBudget };
