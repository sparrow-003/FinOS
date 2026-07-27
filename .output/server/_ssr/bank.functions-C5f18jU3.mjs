import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Cu-NhTpw.mjs";
import { a as objectType, i as numberType, s as stringType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bank.functions-C5f18jU3.js
var bank_functions_C5f18jU3_exports = /* @__PURE__ */ __exportAll({
	n: () => linkBankAccount,
	t: () => bank_functions_exports
});
var bank_functions_exports = /* @__PURE__ */ __exportAll$1({
	createBankTx: () => createBankTx,
	linkBankAccount: () => linkBankAccount,
	testBankConnection: () => testBankConnection
});
var linkBankAccount = createServerFn({ method: "POST" }).validator(objectType({ nickname: stringType().optional() })).handler(createSsrRpc("2718091e14a3562d82cf2c378bc78182c5d89d437541dbfce849d0ea8f9015ea"));
createServerFn({ method: "GET" }).handler(createSsrRpc("e6a6c5de6f00f7eaa70c97f0003b8168a7021206b91b53ea5131c92b72ea75e5"));
createServerFn({ method: "GET" }).validator(objectType({ accountId: stringType() })).handler(createSsrRpc("b029a19b1cab5ed9a68d7f6e6e591b1afae254ec15db4475d0f6dded2d7a8564"));
createServerFn({ method: "GET" }).validator(objectType({ accountId: stringType() })).handler(createSsrRpc("155cdcc6b2f1ae75195b0e1ee16697ed3e0b6418f08be1d0f1010ddc5a63ae39"));
var createBankTx = createServerFn({ method: "POST" }).validator(objectType({
	accountId: stringType(),
	amount: numberType().optional(),
	info: stringType().optional()
})).handler(createSsrRpc("76f03921164ddc611747c8bf610b881a9394a1b3276cf50e43fd63c31992ed7a"));
var testBankConnection = createServerFn({ method: "GET" }).handler(createSsrRpc("2bd6ddcfcf3da463495a7f593c470bd7ebd60e5ee57c424b39bdf09e3c08697a"));
//#endregion
export { linkBankAccount as n, bank_functions_C5f18jU3_exports as t };
