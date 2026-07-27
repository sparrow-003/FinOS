import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { a as objectType, i as numberType, s as stringType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
import { t as bankingService } from "./service-B6DOwWng.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bank.functions-CUlulToW.js
var ACCOUNT_TYPE_MAP = {
	CACC: "checking",
	SVGS: "savings",
	CRED: "credit",
	LOAN: "loan",
	OTHR: "checking"
};
var COLORS = [
	"hsl(199 100% 40%)",
	"hsl(160 84% 39%)",
	"hsl(36 100% 57%)",
	"hsl(340 82% 52%)",
	"hsl(268 83% 58%)",
	"hsl(48 96% 50%)"
];
var colorIndex = 0;
function nextColor() {
	return COLORS[colorIndex++ % COLORS.length];
}
function toAccount(dto, linkedId) {
	return {
		id: linkedId,
		bank: "OBIE Sandbox",
		name: dto.nickname,
		last4: (dto.accountNumber ?? dto.id).slice(-4),
		type: ACCOUNT_TYPE_MAP[dto.type] ?? "checking",
		balance: dto.balance,
		color: nextColor()
	};
}
var linkBankAccount_createServerFn_handler = createServerRpc({
	id: "2718091e14a3562d82cf2c378bc78182c5d89d437541dbfce849d0ea8f9015ea",
	name: "linkBankAccount",
	filename: "src/lib/bank.functions.ts"
}, (opts) => linkBankAccount.__executeServer(opts));
var linkBankAccount = createServerFn({ method: "POST" }).validator(objectType({ nickname: stringType().optional() })).handler(linkBankAccount_createServerFn_handler, async ({ data }) => {
	const { createAccount } = await import("./service-B6DOwWng.mjs").then((n) => n.s).then((n) => n.d);
	const { normalizeAccount } = await import("./service-B6DOwWng.mjs").then((n) => n.s).then((n) => n.u);
	const { upsertAccounts } = await import("./service-B6DOwWng.mjs").then((n) => n.s).then((n) => n.c);
	const raw = await createAccount(data.nickname);
	const acct = normalizeAccount(raw, raw.balance);
	await upsertAccounts([acct]);
	return toAccount(acct, `bank-${acct.id}`);
});
var fetchLinkedAccounts_createServerFn_handler = createServerRpc({
	id: "e6a6c5de6f00f7eaa70c97f0003b8168a7021206b91b53ea5131c92b72ea75e5",
	name: "fetchLinkedAccounts",
	filename: "src/lib/bank.functions.ts"
}, (opts) => fetchLinkedAccounts.__executeServer(opts));
var fetchLinkedAccounts = createServerFn({ method: "GET" }).handler(fetchLinkedAccounts_createServerFn_handler, async () => {
	return (await bankingService.getAccounts()).map((d, i) => {
		colorIndex = i;
		return toAccount(d, `bank-${d.id}`);
	});
});
var fetchAccountBalance_createServerFn_handler = createServerRpc({
	id: "b029a19b1cab5ed9a68d7f6e6e591b1afae254ec15db4475d0f6dded2d7a8564",
	name: "fetchAccountBalance",
	filename: "src/lib/bank.functions.ts"
}, (opts) => fetchAccountBalance.__executeServer(opts));
var fetchAccountBalance = createServerFn({ method: "GET" }).validator(objectType({ accountId: stringType() })).handler(fetchAccountBalance_createServerFn_handler, async ({ data }) => {
	const rawId = data.accountId.replace("bank-", "");
	const balances = await bankingService.getAccountBalances(rawId);
	return {
		amount: balances[0]?.currentBalance ?? 0,
		currency: balances[0]?.currency ?? "GBP",
		creditDebitIndicator: balances[0]?.creditDebitIndicator ?? "Credit"
	};
});
var fetchAccountTransactions_createServerFn_handler = createServerRpc({
	id: "155cdcc6b2f1ae75195b0e1ee16697ed3e0b6418f08be1d0f1010ddc5a63ae39",
	name: "fetchAccountTransactions",
	filename: "src/lib/bank.functions.ts"
}, (opts) => fetchAccountTransactions.__executeServer(opts));
var fetchAccountTransactions = createServerFn({ method: "GET" }).validator(objectType({ accountId: stringType() })).handler(fetchAccountTransactions_createServerFn_handler, async ({ data }) => {
	const rawId = data.accountId.replace("bank-", "");
	return (await bankingService.getTransactions(rawId)).map((t, i) => ({
		id: `btx-${i}`,
		date: t.date,
		accountId: data.accountId,
		merchant: t.merchant,
		category: "other",
		amount: t.creditDebitIndicator === "Credit" ? t.amount : -t.amount,
		risk: t.risk,
		reasons: ["Verified bank transaction"]
	}));
});
var createBankTx_createServerFn_handler = createServerRpc({
	id: "76f03921164ddc611747c8bf610b881a9394a1b3276cf50e43fd63c31992ed7a",
	name: "createBankTx",
	filename: "src/lib/bank.functions.ts"
}, (opts) => createBankTx.__executeServer(opts));
var createBankTx = createServerFn({ method: "POST" }).validator(objectType({
	accountId: stringType(),
	amount: numberType().optional(),
	info: stringType().optional()
})).handler(createBankTx_createServerFn_handler, async ({ data }) => {
	const { createTransaction } = await import("./service-B6DOwWng.mjs").then((n) => n.s).then((n) => n.d);
	const raw = await createTransaction(data.accountId.replace("bank-", ""), data.amount, data.info);
	return {
		transactionId: raw.TransactionId,
		amount: Number.parseFloat(raw.Amount.Amount),
		currency: raw.Amount.Currency,
		creditDebitIndicator: raw.CreditDebitIndicator,
		status: raw.Status,
		bookingDateTime: raw.BookingDateTime,
		transactionInformation: raw.TransactionInformation ?? "",
		merchantName: raw.TransactionInformation ?? ""
	};
});
var testBankConnection_createServerFn_handler = createServerRpc({
	id: "2bd6ddcfcf3da463495a7f593c470bd7ebd60e5ee57c424b39bdf09e3c08697a",
	name: "testBankConnection",
	filename: "src/lib/bank.functions.ts"
}, (opts) => testBankConnection.__executeServer(opts));
var testBankConnection = createServerFn({ method: "GET" }).handler(testBankConnection_createServerFn_handler, async () => {
	const results = [];
	const conn = await bankingService.testConnection();
	results.push({
		step: "getAccessToken",
		status: conn.ok ? "ok" : "error",
		detail: conn.message
	});
	if (!conn.ok) return {
		success: false,
		results
	};
	try {
		const acct = await bankingService.getAccounts();
		results.push({
			step: "getBankAccounts",
			status: "ok",
			detail: `${acct.length} account(s) found`
		});
	} catch (e) {
		results.push({
			step: "getBankAccounts",
			status: "error",
			detail: String(e)
		});
	}
	try {
		const balances = await bankingService.getBalances();
		results.push({
			step: "getBalances",
			status: "ok",
			detail: `${balances.length} balance(s) found`
		});
	} catch (e) {
		results.push({
			step: "getBalances",
			status: "error",
			detail: String(e)
		});
	}
	return {
		success: true,
		results
	};
});
//#endregion
export { createBankTx_createServerFn_handler, fetchAccountBalance_createServerFn_handler, fetchAccountTransactions_createServerFn_handler, fetchLinkedAccounts_createServerFn_handler, linkBankAccount_createServerFn_handler, testBankConnection_createServerFn_handler };
