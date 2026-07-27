import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { a as objectType, s as stringType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
import { a as getTransactions, c as syncAll, i as getBalances, l as upsertAccounts, n as getAccountById, r as getAccounts, t as bankingService } from "./service-B6DOwWng.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bank.functions-XjZ0Z_D6.js
var connectBank_createServerFn_handler = createServerRpc({
	id: "6b6b485cf13d6a872f6e249eea399d497d97e6e26e3d597a80824aefcddab7a4",
	name: "connectBank",
	filename: "src/lib/api/bank.functions.ts"
}, (opts) => connectBank.__executeServer(opts));
var connectBank = createServerFn({ method: "POST" }).validator(objectType({ nickname: stringType().optional() })).handler(connectBank_createServerFn_handler, async ({ data }) => {
	try {
		const test = await bankingService.testConnection();
		if (!test.ok) return {
			success: false,
			data: null,
			error: test.message
		};
		const { createAccount } = await import("./service-B6DOwWng.mjs").then((n) => n.s).then((n) => n.d);
		const { normalizeAccount } = await import("./service-B6DOwWng.mjs").then((n) => n.s).then((n) => n.u);
		const raw = await createAccount(data.nickname);
		const acct = normalizeAccount(raw, raw.balance);
		return {
			success: true,
			data: {
				message: `Connected and synced ${await upsertAccounts([acct])} account(s)`,
				accountId: acct.id
			},
			error: null
		};
	} catch (e) {
		return {
			success: false,
			data: null,
			error: e.message
		};
	}
});
var syncBank_createServerFn_handler = createServerRpc({
	id: "3bca8d8a77ef5b3cc2cdb26df61b041394a3c8ad7b50c053c6251fa34909b324",
	name: "syncBank",
	filename: "src/lib/api/bank.functions.ts"
}, (opts) => syncBank.__executeServer(opts));
var syncBank = createServerFn({ method: "POST" }).handler(syncBank_createServerFn_handler, async () => {
	try {
		const result = await syncAll();
		if (!result.success) return {
			success: false,
			data: null,
			error: result.errors.join("; ")
		};
		return {
			success: true,
			data: {
				accountsSynced: result.accountsSynced,
				transactionsSynced: result.transactionsSynced,
				duplicatesSkipped: result.duplicatesSkipped,
				syncedAt: result.syncedAt
			},
			error: null
		};
	} catch (e) {
		return {
			success: false,
			data: null,
			error: e.message
		};
	}
});
var fetchAccountsApi_createServerFn_handler = createServerRpc({
	id: "b7ae5f4c96517abd1f2a17b99527bf6002e8ac94d1d3829f44da8c68379780e1",
	name: "fetchAccountsApi",
	filename: "src/lib/api/bank.functions.ts"
}, (opts) => fetchAccountsApi.__executeServer(opts));
var fetchAccountsApi = createServerFn({ method: "GET" }).handler(fetchAccountsApi_createServerFn_handler, async () => {
	try {
		return {
			success: true,
			data: await bankingService.getAccounts(),
			error: null
		};
	} catch (e) {
		return {
			success: true,
			data: await getAccounts(),
			error: null
		};
	}
});
var fetchAccountByIdApi_createServerFn_handler = createServerRpc({
	id: "82185b24b90e315883e5f3e0b954e723adfa6ce941cac8ad8255d094d19ea3d3",
	name: "fetchAccountByIdApi",
	filename: "src/lib/api/bank.functions.ts"
}, (opts) => fetchAccountByIdApi.__executeServer(opts));
var fetchAccountByIdApi = createServerFn({ method: "GET" }).validator(objectType({ id: stringType() })).handler(fetchAccountByIdApi_createServerFn_handler, async ({ data }) => {
	try {
		const { rawApi } = await import("./banking-B76XxQeV.mjs");
		const { normalizeAccount } = await import("./service-B6DOwWng.mjs").then((n) => n.s).then((n) => n.u);
		return {
			success: true,
			data: normalizeAccount(await rawApi.fetchAccountById(data.id)),
			error: null
		};
	} catch {
		const dbAccount = await getAccountById(data.id);
		if (!dbAccount) return {
			success: false,
			data: null,
			error: "Account not found"
		};
		return {
			success: true,
			data: dbAccount,
			error: null
		};
	}
});
var fetchBalancesApi_createServerFn_handler = createServerRpc({
	id: "a0766f9976e6822d58eb00e01133fd0f3b50b994b154e2abe3bd73d1e5f5d53c",
	name: "fetchBalancesApi",
	filename: "src/lib/api/bank.functions.ts"
}, (opts) => fetchBalancesApi.__executeServer(opts));
var fetchBalancesApi = createServerFn({ method: "GET" }).handler(fetchBalancesApi_createServerFn_handler, async () => {
	try {
		return {
			success: true,
			data: await bankingService.getBalances(),
			error: null
		};
	} catch {
		return {
			success: true,
			data: await getBalances(),
			error: null
		};
	}
});
var fetchTransactionsApi_createServerFn_handler = createServerRpc({
	id: "d3c7cd832b9d0408f816dd65fa578f7a0ce3232888f8726212e09a8104707313",
	name: "fetchTransactionsApi",
	filename: "src/lib/api/bank.functions.ts"
}, (opts) => fetchTransactionsApi.__executeServer(opts));
var fetchTransactionsApi = createServerFn({ method: "GET" }).validator(objectType({ accountId: stringType().optional() })).handler(fetchTransactionsApi_createServerFn_handler, async ({ data }) => {
	try {
		if (data.accountId) return {
			success: true,
			data: await bankingService.getTransactions(data.accountId),
			error: null
		};
		return {
			success: true,
			data: await getTransactions(),
			error: null
		};
	} catch {
		return {
			success: true,
			data: await getTransactions(data.accountId),
			error: null
		};
	}
});
//#endregion
export { connectBank_createServerFn_handler, fetchAccountByIdApi_createServerFn_handler, fetchAccountsApi_createServerFn_handler, fetchBalancesApi_createServerFn_handler, fetchTransactionsApi_createServerFn_handler, syncBank_createServerFn_handler };
