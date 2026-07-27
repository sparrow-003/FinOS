import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { a as objectType, i as numberType, s as stringType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/live.functions-C57WeV-f.js
var getBankSnapshot_createServerFn_handler = createServerRpc({
	id: "c9912924d889882f0c9db19f176fe84cab7ca5fd7430949b345c5b2cdf50036c",
	name: "getBankSnapshot",
	filename: "src/lib/live.functions.ts"
}, (opts) => getBankSnapshot.__executeServer(opts));
var getBankSnapshot = createServerFn({ method: "GET" }).handler(getBankSnapshot_createServerFn_handler, async () => {
	try {
		const { fetchBankSnapshot } = await import("./bank-live-G_YDKA3L.mjs");
		const snap = await fetchBankSnapshot();
		let transactions = snap.transactions;
		try {
			const { getAdminDb } = await import("./db-DIefrluV.mjs");
			const supabase = await getAdminDb();
			if (!supabase) throw new Error("no database");
			const { data: payments } = await supabase.from("payments").select("*").order("created_at", { ascending: false });
			if (payments && payments.length > 0) transactions = [...payments.map((p) => ({
				id: `manual-${p.id}`,
				accountId: p.from_account_id ?? snap.accounts[0]?.id ?? "manual",
				merchant: p.recipient,
				amount: -(p.amount ?? 0),
				category: p.category ?? "payment",
				date: p.created_at?.slice(0, 10) ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
				risk: 0,
				isSubscription: false,
				reasons: []
			})), ...transactions];
		} catch {}
		return {
			ok: true,
			live: true,
			fetchedAt: snap.fetchedAt,
			currency: snap.currency,
			accounts: snap.accounts,
			transactions,
			scoredBy: snap.scoredBy,
			warnings: snap.warnings
		};
	} catch (e) {
		const error = e.message;
		console.error("[bank-live] snapshot failed:", error);
		return {
			ok: false,
			live: false,
			error
		};
	}
});
var bankLogin_createServerFn_handler = createServerRpc({
	id: "6b99049a6ac122e01c61979e2bf7a306e07a7439e7cdb087e7f0001950b428a5",
	name: "bankLogin",
	filename: "src/lib/live.functions.ts"
}, (opts) => bankLogin.__executeServer(opts));
var bankLogin = createServerFn({ method: "POST" }).validator(objectType({
	username: stringType().min(1),
	password: stringType().min(1)
})).handler(bankLogin_createServerFn_handler, async ({ data }) => {
	const { loginWithCredentials } = await import("./token-store-DhiTP_Wp.mjs").then((n) => n.r).then((n) => n.i);
	try {
		const result = await loginWithCredentials(data.username, data.password);
		return {
			ok: true,
			expiresIn: result.expiresIn,
			accounts: result.accounts
		};
	} catch (e) {
		return {
			ok: false,
			error: e.message
		};
	}
});
var seedBankHistory_createServerFn_handler = createServerRpc({
	id: "33ccd8fccac187ad1efc0a6812eddbdf9429fa4991f26713d31a70f7c19332aa",
	name: "seedBankHistory",
	filename: "src/lib/live.functions.ts"
}, (opts) => seedBankHistory.__executeServer(opts));
var seedBankHistory = createServerFn({ method: "POST" }).validator(objectType({
	accountId: stringType().optional(),
	months: numberType().min(1).max(12).optional()
})).handler(seedBankHistory_createServerFn_handler, async ({ data }) => {
	try {
		const { seedTransactions } = await import("./bank-seed-DHuZosWz.mjs");
		let accountId = data.accountId?.replace(/^bank-/, "");
		if (!accountId) {
			const { fetchBankSnapshot } = await import("./bank-live-G_YDKA3L.mjs");
			const snap = await fetchBankSnapshot();
			const counts = /* @__PURE__ */ new Map();
			for (const t of snap.transactions) counts.set(t.accountId, (counts.get(t.accountId) ?? 0) + 1);
			const busiest = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? snap.accounts[0]?.id;
			if (!busiest) return {
				ok: false,
				error: "No accounts available to seed"
			};
			accountId = busiest.replace(/^bank-/, "");
		}
		const result = await seedTransactions(accountId, data.months ?? 6);
		return {
			ok: result.posted > 0,
			posted: result.posted,
			failed: result.failed,
			accountId,
			error: result.errors[0]
		};
	} catch (e) {
		return {
			ok: false,
			error: e.message
		};
	}
});
var getDemoCredentials_createServerFn_handler = createServerRpc({
	id: "8d2510288eaaf51c24e86af237a47bd8e727e9245f55ec1a741a1efc46e6f4b7",
	name: "getDemoCredentials",
	filename: "src/lib/live.functions.ts"
}, (opts) => getDemoCredentials.__executeServer(opts));
var getDemoCredentials = createServerFn({ method: "GET" }).handler(getDemoCredentials_createServerFn_handler, async () => {
	const username = processModule.env.BANK_USERNAME ?? "";
	const password = processModule.env.BANK_PASSWORD ?? "";
	return {
		username,
		password,
		available: Boolean(username && password)
	};
});
//#endregion
export { bankLogin_createServerFn_handler, getBankSnapshot_createServerFn_handler, getDemoCredentials_createServerFn_handler, seedBankHistory_createServerFn_handler };
