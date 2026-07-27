import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Cu-NhTpw.mjs";
import { a as objectType, i as numberType, s as stringType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/live.functions-5gPUiPXZ.js
/**
* The app's single source of real data. Pages call this through
* data-service hooks; mock data is only used when this returns ok:false.
*/
var getBankSnapshot = createServerFn({ method: "GET" }).handler(createSsrRpc("c9912924d889882f0c9db19f176fe84cab7ca5fd7430949b345c5b2cdf50036c"));
/** Signs in against the bank's Keycloak with the credentials typed on the login page. */
var bankLogin = createServerFn({ method: "POST" }).validator(objectType({
	username: stringType().min(1),
	password: stringType().min(1)
})).handler(createSsrRpc("6b99049a6ac122e01c61979e2bf7a306e07a7439e7cdb087e7f0001950b428a5"));
/**
* Fills an account with realistic history via the bank's POST transactions API.
* The records are created at the bank, so every page then reads them back through
* the normal GET endpoints — nothing is stored locally.
*/
var seedBankHistory = createServerFn({ method: "POST" }).validator(objectType({
	accountId: stringType().optional(),
	months: numberType().min(1).max(12).optional()
})).handler(createSsrRpc("33ccd8fccac187ad1efc0a6812eddbdf9429fa4991f26713d31a70f7c19332aa"));
/** Credentials the login page's autofill button uses (server-held, never bundled). */
var getDemoCredentials = createServerFn({ method: "GET" }).handler(createSsrRpc("8d2510288eaaf51c24e86af237a47bd8e727e9245f55ec1a741a1efc46e6f4b7"));
//#endregion
export { bankLogin, getBankSnapshot, getDemoCredentials, seedBankHistory };
