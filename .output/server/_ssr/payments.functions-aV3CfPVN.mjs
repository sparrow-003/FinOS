import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Cu-NhTpw.mjs";
import { a as objectType, i as numberType, r as enumType, s as stringType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payments.functions-aV3CfPVN.js
var payments_functions_aV3CfPVN_exports = /* @__PURE__ */ __exportAll({
	i: () => payments_functions_exports,
	n: () => listPayments,
	r: () => makeTransaction,
	t: () => createPayment
});
var payments_functions_exports = /* @__PURE__ */ __exportAll$1({
	createPayment: () => createPayment,
	listPayments: () => listPayments,
	makeTransaction: () => makeTransaction
});
var makeTransaction = createServerFn({ method: "POST" }).validator(objectType({
	merchant: stringType().min(1),
	amount: numberType().positive(),
	category: enumType([
		"payment",
		"transfer",
		"goods",
		"services",
		"bills",
		"rent",
		"groceries",
		"dining",
		"entertainment",
		"transport",
		"health",
		"education",
		"other"
	]).default("payment"),
	reference: stringType().optional(),
	accountId: stringType().optional()
})).handler(createSsrRpc("1c25e5f12a7b1b4052201bec1113c084609e4359fb4e835247db75aa719c7b5e"));
var createPayment = createServerFn({ method: "POST" }).validator(objectType({
	recipient: stringType(),
	amount: numberType(),
	reference: stringType().optional(),
	frequency: stringType().optional(),
	fromAccountId: stringType().optional()
})).handler(createSsrRpc("f97be6d4c8855fbefb907940435de663fef1cc45638a90b6e03916ec169f926e"));
var listPayments = createServerFn({ method: "GET" }).handler(createSsrRpc("047af6c1789eeb1dca8a6053caabe9959b2e65988487d6b69fc602d59081ffed"));
//#endregion
export { payments_functions_aV3CfPVN_exports as i, listPayments as n, makeTransaction as r, createPayment as t };
