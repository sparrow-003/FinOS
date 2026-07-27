import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Cu-NhTpw.mjs";
import { a as objectType, i as numberType, s as stringType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/goals.functions-BW7FlAhw.js
var goals_functions_BW7FlAhw_exports = /* @__PURE__ */ __exportAll({
	a: () => listGoals,
	i: () => goals_functions_exports,
	n: () => createGoal,
	o: () => updateGoal,
	r: () => deleteGoal,
	t: () => contributeToGoal
});
var goals_functions_exports = /* @__PURE__ */ __exportAll$1({
	contributeToGoal: () => contributeToGoal,
	createGoal: () => createGoal,
	deleteGoal: () => deleteGoal,
	listGoals: () => listGoals,
	updateGoal: () => updateGoal
});
var listGoals = createServerFn({ method: "GET" }).handler(createSsrRpc("bd97e917a1c30e756911ff3602dd56ac657e8aeae33f4bcfb0ab41483a922bb0"));
var createGoal = createServerFn({ method: "POST" }).validator(objectType({
	name: stringType(),
	emoji: stringType(),
	target: numberType(),
	deadline: stringType(),
	saved: numberType().optional()
})).handler(createSsrRpc("aaa2eb8dd9a6725807e0f8511ca7f677bb852e14ab46579ab1f4313d501f3e0d"));
var updateGoal = createServerFn({ method: "POST" }).validator(objectType({
	id: stringType(),
	name: stringType().optional(),
	emoji: stringType().optional(),
	target: numberType().optional(),
	saved: numberType().optional(),
	deadline: stringType().optional()
})).handler(createSsrRpc("459fac5eaf70fca4736acda6cdcd069e5ea89a7a1d84817156a9c93ecde0715b"));
var deleteGoal = createServerFn({ method: "POST" }).validator(objectType({ id: stringType() })).handler(createSsrRpc("75750db5ecbc0d21a03c50506725658e36896091de7468d26b2c8e178ada5213"));
var contributeToGoal = createServerFn({ method: "POST" }).validator(objectType({
	id: stringType(),
	amount: numberType()
})).handler(createSsrRpc("373df960a73fc5be0f52c52dffbbc0ddcf8701ed840679e15fbf5f2e928de9d8"));
//#endregion
export { listGoals as a, goals_functions_BW7FlAhw_exports as i, createGoal as n, updateGoal as o, deleteGoal as r, contributeToGoal as t };
