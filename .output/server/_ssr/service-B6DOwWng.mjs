import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { n as getCredentials, t as getAccessToken } from "./token-store-DhiTP_Wp.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/service-B6DOwWng.js
var service_B6DOwWng_exports = /* @__PURE__ */ __exportAll({
	a: () => getAccounts,
	c: () => supabase_repo_exports,
	d: () => raw_api_exports,
	i: () => getAccountById,
	l: () => upsertAccounts,
	n: () => bankingService,
	o: () => getBalances,
	r: () => syncAll,
	s: () => getTransactions,
	t: () => BankingService,
	u: () => normalizer_exports
});
var raw_api_exports = /* @__PURE__ */ __exportAll$1({
	createAccount: () => createAccount,
	createTransaction: () => createTransaction,
	fetchAccountBalances: () => fetchAccountBalances,
	fetchAccountById: () => fetchAccountById,
	fetchAccounts: () => fetchAccounts,
	fetchAllBalances: () => fetchAllBalances,
	fetchTransactions: () => fetchTransactions
});
var MAX_RETRIES = 3;
var BASE_DELAY_MS = 500;
function apiBase() {
	return `https://core-api.${getCredentials().domain}/api/obie-aisp/v4.0`;
}
async function retry(fn) {
	let lastErr;
	for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) try {
		return await fn();
	} catch (err) {
		lastErr = err;
		if (attempt < MAX_RETRIES) {
			const delay = BASE_DELAY_MS * 2 ** (attempt - 1);
			await new Promise((r) => setTimeout(r, delay));
		}
	}
	throw lastErr;
}
async function authedFetch(path, options) {
	return retry(async () => {
		const token = await getAccessToken();
		const url = `${apiBase()}${path}`;
		const res = await fetch(url, {
			...options,
			headers: {
				...options?.headers,
				Authorization: `Bearer ${token}`,
				"Content-Type": "application/json",
				Accept: "application/json, text/plain, */*"
			}
		});
		if (!res.ok) {
			const body = await res.text().catch(() => "");
			throw new Error(`OBIE API ${res.status} ${res.statusText}: ${body}`);
		}
		return res.json();
	});
}
async function fetchAccounts() {
	return (await authedFetch("/accounts?type=domestic")).Data.Account;
}
async function fetchAccountById(accountId) {
	return (await authedFetch(`/accounts/${accountId}`)).Data.Account[0];
}
async function fetchAllBalances() {
	const accounts = await fetchAccounts();
	const all = [];
	for (const a of accounts) try {
		const bals = await fetchAccountBalances(a.AccountId);
		all.push(...bals);
	} catch {}
	return all;
}
async function fetchAccountBalances(accountId) {
	return (await authedFetch(`/accounts/${accountId}/balances`)).Data.Balance;
}
async function fetchTransactions(accountId) {
	return (await authedFetch(`/accounts/${accountId}/transactions`)).Data.Transaction;
}
function randomDigits(length) {
	let result = "";
	for (let i = 0; i < length; i++) result += Math.floor(Math.random() * 10);
	return result;
}
async function createAccount(nickname) {
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const identification = randomDigits(14);
	const secondaryId = randomDigits(5);
	const balance = Number.parseFloat((Math.random() * 5e3).toFixed(2));
	const chosenNickname = nickname ?? "New Account";
	const a = (await authedFetch("/accounts", {
		method: "POST",
		body: JSON.stringify({
			Nickname: chosenNickname,
			StatusUpdateDateTime: now,
			OpeningDate: now,
			Status: "Enabled",
			AccountCategory: "Personal",
			AccountTypeCode: "CACC",
			Balance: String(balance),
			Currency: "GBP",
			Account: [{
				SchemeName: "UK.OBIE.SortCodeAccountNumber",
				Identification: identification,
				Name: chosenNickname,
				SecondaryIdentification: secondaryId
			}],
			Servicer: {
				SchemeName: "UK.OBIE.BICFI",
				Identification: "SC802001",
				Name: "ServicerNameSample"
			},
			StatementFrequencyAndFormat: [{
				CommunicationMethod: "EMAL",
				Format: "DPDF",
				Frequency: "DAIL"
			}],
			InternationalAccount: false
		})
	}))?.Data?.Account?.[0];
	return {
		AccountId: a?.AccountId ?? `sim-${randomDigits(8)}`,
		Currency: a?.Currency ?? "GBP",
		AccountType: a?.AccountType ?? "Personal",
		AccountSubType: a?.AccountSubType ?? "Current",
		accountId: a?.AccountId ?? `sim-${randomDigits(8)}`,
		balance
	};
}
async function createTransaction(accountId, amount, info) {
	const amt = amount ?? Number.parseFloat((Math.random() * 500).toFixed(2));
	const desc = info ?? "Payment";
	const body = {
		TransactionReference: `Ref ${randomDigits(12)}`,
		Amount: {
			Amount: String(amt),
			Currency: "GBP"
		},
		CreditDebitIndicator: "Credit",
		Status: "PDNG",
		BookingDateTime: (/* @__PURE__ */ new Date()).toISOString(),
		ValueDateTime: (/* @__PURE__ */ new Date()).toISOString(),
		TransactionInformation: desc,
		BankTransactionCode: {
			Code: "IssuedCreditTransfer",
			SubCode: "AutomaticTransfer"
		},
		ProprietaryBankTransactionCode: {
			Code: "Transfer",
			Issuer: "CoreBank"
		},
		Balance: {
			Amount: {
				Amount: String((Math.random() * 5e3).toFixed(2)),
				Currency: "GBP"
			},
			CreditDebitIndicator: "Credit",
			Type: "ITBD"
		},
		MerchantDetails: {
			MerchantName: desc,
			MerchantCategoryCode: "1711"
		}
	};
	const t = (await authedFetch(`/accounts/${accountId}/transactions`, {
		method: "POST",
		body: JSON.stringify(body)
	}))?.Data?.Transaction?.[0];
	return {
		TransactionId: t?.TransactionId ?? `tx-${randomDigits(8)}`,
		AccountId: accountId,
		Amount: {
			Amount: String(amt),
			Currency: "GBP"
		},
		CreditDebitIndicator: "Credit",
		Status: "PDNG",
		BookingDateTime: (/* @__PURE__ */ new Date()).toISOString(),
		TransactionInformation: desc,
		MerchantDetails: t?.MerchantDetails ?? { MerchantName: desc }
	};
}
var normalizer_exports = /* @__PURE__ */ __exportAll$1({
	normalizeAccount: () => normalizeAccount,
	normalizeBalance: () => normalizeBalance,
	normalizeTransaction: () => normalizeTransaction
});
var BANK_LABELS = {
	"Banfico Payments": "Banfico",
	default: "OBIE Sandbox"
};
function inferType(obieType, subType) {
	const t = `${obieType}/${subType}`.toLowerCase();
	if (t.includes("savings") || t.includes("svgs")) return "savings";
	if (t.includes("credit") || t.includes("cred")) return "credit";
	if (t.includes("loan")) return "loan";
	if (t.includes("investment") || t.includes("inve")) return "investment";
	return "checking";
}
var PALETTE = [
	"#0ea5e9",
	"#8b5cf6",
	"#f59e0b",
	"#10b981",
	"#ef4444"
];
var colorIdx = 0;
function nextColor() {
	return PALETTE[colorIdx++ % PALETTE.length];
}
function normalizeAccount(raw, balance) {
	const meta = raw.Account?.[0];
	const bankName = BANK_LABELS[meta?.Name ?? ""] ?? BANK_LABELS.default;
	return {
		id: raw.AccountId,
		bankName,
		accountNumber: meta?.Identification ?? raw.AccountId,
		nickname: meta?.Name ?? `Account ${raw.AccountId}`,
		type: inferType(raw.AccountType, raw.AccountSubType),
		currency: raw.Currency,
		balance: balance ?? 0,
		status: "active",
		color: nextColor(),
		syncedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
function normalizeBalance(raw) {
	return {
		accountId: raw.AccountId,
		currentBalance: Number.parseFloat(raw.Amount.Amount),
		currency: raw.Amount.Currency,
		creditDebitIndicator: raw.CreditDebitIndicator,
		lastUpdated: raw.LastUpdatedDateTime ?? (/* @__PURE__ */ new Date()).toISOString()
	};
}
var FALLBACK_MERCHANTS = [
	"Online Retail",
	"Subscription",
	"Transfer",
	"Payment",
	"Unknown Merchant"
];
function normalizeTransaction(raw) {
	const amount = Number.parseFloat(raw.Amount.Amount);
	const merchant = raw.MerchantDetails?.MerchantName ?? raw.TransactionInformation ?? FALLBACK_MERCHANTS[Math.floor(Math.random() * FALLBACK_MERCHANTS.length)];
	return {
		id: raw.TransactionId,
		accountId: raw.AccountId,
		amount,
		currency: raw.Amount.Currency,
		merchant,
		description: raw.TransactionInformation ?? merchant,
		creditDebitIndicator: raw.CreditDebitIndicator,
		date: raw.BookingDateTime,
		status: raw.Status,
		category: "general",
		risk: amount > 1e3 ? .2 : Math.random() * .1
	};
}
var supabase_repo_exports = /* @__PURE__ */ __exportAll$1({
	getAccountById: () => getAccountById,
	getAccounts: () => getAccounts,
	getBalances: () => getBalances,
	getTransactions: () => getTransactions,
	upsertAccounts: () => upsertAccounts,
	upsertBalances: () => upsertBalances,
	upsertTransactions: () => upsertTransactions
});
function hasServiceKey() {
	return !!(processModule.env.SUPABASE_URL && processModule.env.SUPABASE_SERVICE_ROLE_KEY);
}
async function getAdmin() {
	if (!hasServiceKey()) return null;
	try {
		const { supabaseAdmin } = await import("./client.server-C-tUA3CX.mjs");
		return supabaseAdmin;
	} catch {
		return null;
	}
}
async function upsertAccounts(accounts) {
	const supabase = await getAdmin();
	if (!supabase) return 0;
	let count = 0;
	for (const a of accounts) {
		const { error } = await supabase.from("linked_accounts").upsert({
			obie_account_id: a.id,
			bank_name: a.bankName,
			account_number: a.accountNumber,
			nickname: a.nickname,
			type: a.type,
			currency: a.currency,
			balance: a.balance,
			status: a.status,
			color: a.color,
			synced_at: a.syncedAt
		}, { onConflict: "obie_account_id" });
		if (!error) count++;
	}
	return count;
}
async function upsertBalances(balances) {
	const supabase = await getAdmin();
	if (!supabase) return 0;
	let count = 0;
	for (const b of balances) {
		const { error } = await supabase.from("account_balances").upsert({
			account_id: b.accountId,
			current_balance: b.currentBalance,
			currency: b.currency,
			credit_debit_indicator: b.creditDebitIndicator,
			last_updated: b.lastUpdated
		}, { onConflict: "account_id" });
		if (!error) count++;
	}
	return count;
}
var TX_TABLE = "bank_transactions";
async function upsertTransactions(txns) {
	const supabase = await getAdmin();
	if (!supabase) return {
		inserted: 0,
		skipped: 0
	};
	const existing = await fetchExistingTransactionIds(txns.map((t) => t.id));
	const newTxns = txns.filter((t) => !existing.has(t.id));
	if (newTxns.length === 0) return {
		inserted: 0,
		skipped: txns.length
	};
	let inserted = 0;
	for (const t of newTxns) {
		const { error } = await supabase.from(TX_TABLE).insert({
			obie_transaction_id: t.id,
			account_id: t.accountId,
			amount: t.amount,
			currency: t.currency,
			merchant: t.merchant,
			description: t.description,
			credit_debit_indicator: t.creditDebitIndicator,
			transaction_date: t.date,
			status: t.status,
			category: t.category,
			risk_score: t.risk
		});
		if (!error) inserted++;
	}
	return {
		inserted,
		skipped: txns.length - inserted
	};
}
async function fetchExistingTransactionIds(ids) {
	if (ids.length === 0) return /* @__PURE__ */ new Set();
	const supabase = await getAdmin();
	if (!supabase) return /* @__PURE__ */ new Set();
	const { data } = await supabase.from(TX_TABLE).select("obie_transaction_id").in("obie_transaction_id", ids);
	return new Set((data ?? []).map((r) => r.obie_transaction_id));
}
async function getAccounts() {
	const supabase = await getAdmin();
	if (!supabase) return [];
	const { data } = await supabase.from("linked_accounts").select("*");
	return (data ?? []).map((r) => ({
		id: r.obie_account_id,
		bankName: r.bank_name,
		accountNumber: r.account_number,
		nickname: r.nickname,
		type: r.type,
		currency: r.currency,
		balance: Number(r.balance),
		status: r.status,
		color: r.color,
		syncedAt: r.synced_at ?? ""
	}));
}
async function getAccountById(obieAccountId) {
	const supabase = await getAdmin();
	if (!supabase) return null;
	const { data } = await supabase.from("linked_accounts").select("*").eq("obie_account_id", obieAccountId).single();
	if (!data) return null;
	const r = data;
	return {
		id: r.obie_account_id,
		bankName: r.bank_name,
		accountNumber: r.account_number,
		nickname: r.nickname,
		type: r.type,
		currency: r.currency,
		balance: Number(r.balance),
		status: r.status,
		color: r.color,
		syncedAt: r.synced_at ?? ""
	};
}
async function getTransactions(accountId) {
	const supabase = await getAdmin();
	if (!supabase) return [];
	let query = supabase.from(TX_TABLE).select("*").order("transaction_date", { ascending: false });
	if (accountId) query = query.eq("account_id", accountId);
	const { data } = await query;
	return (data ?? []).map((r) => ({
		id: r.obie_transaction_id,
		accountId: r.account_id,
		amount: Number(r.amount),
		currency: r.currency,
		merchant: r.merchant,
		description: r.description,
		creditDebitIndicator: r.credit_debit_indicator,
		date: r.transaction_date,
		status: r.status,
		category: r.category,
		risk: Number(r.risk_score)
	}));
}
async function getBalances() {
	const supabase = await getAdmin();
	if (!supabase) return [];
	const { data } = await supabase.from("account_balances").select("*");
	return (data ?? []).map((r) => ({
		accountId: r.account_id,
		currentBalance: Number(r.current_balance),
		currency: r.currency,
		creditDebitIndicator: r.credit_debit_indicator,
		lastUpdated: r.last_updated
	}));
}
async function syncAll() {
	const errors = [];
	try {
		const rawAccounts = await fetchAccounts();
		const rawBalances = await fetchAllBalances();
		const balanceMap = new Map(rawBalances.map((b) => [b.AccountId, Number.parseFloat(b.Amount.Amount)]));
		const accounts = rawAccounts.map((a) => normalizeAccount(a, balanceMap.get(a.AccountId)));
		const accountsSynced = await upsertAccounts(accounts);
		await upsertBalances(rawBalances.map((b) => normalizeBalance(b)));
		let transactionsSynced = 0;
		let duplicatesSkipped = 0;
		for (const account of accounts) try {
			const result = await upsertTransactions((await fetchTransactions(account.id)).map((t) => normalizeTransaction(t)));
			transactionsSynced += result.inserted;
			duplicatesSkipped += result.skipped;
		} catch (e) {
			errors.push(`txns for ${account.id}: ${e.message}`);
		}
		return {
			success: true,
			accountsSynced,
			transactionsSynced,
			duplicatesSkipped,
			errors,
			syncedAt: (/* @__PURE__ */ new Date()).toISOString()
		};
	} catch (e) {
		return {
			success: false,
			accountsSynced: 0,
			transactionsSynced: 0,
			duplicatesSkipped: 0,
			errors: [e.message],
			syncedAt: (/* @__PURE__ */ new Date()).toISOString()
		};
	}
}
var BankingService = class {
	async getAccessToken() {
		return getAccessToken();
	}
	async testConnection() {
		try {
			await getAccessToken();
			await fetchAccounts();
			return {
				ok: true,
				message: "Connected to OBIE sandbox"
			};
		} catch (e) {
			return {
				ok: false,
				message: e.message
			};
		}
	}
	async syncAll() {
		return syncAll();
	}
	async getAccounts() {
		try {
			const raw = await fetchAccounts();
			const rawBalances = await fetchAllBalances();
			const balanceMap = new Map(rawBalances.map((b) => [b.AccountId, Number.parseFloat(b.Amount.Amount)]));
			return raw.map((a) => normalizeAccount(a, balanceMap.get(a.AccountId)));
		} catch {
			return getAccounts();
		}
	}
	async getAccountById(accountId) {
		try {
			return normalizeAccount(await fetchAccountById(accountId));
		} catch {
			return getAccountById(accountId);
		}
	}
	async getBalances() {
		try {
			return (await fetchAllBalances()).map((b) => normalizeBalance(b));
		} catch {
			return getBalances();
		}
	}
	async getAccountBalances(accountId) {
		return (await fetchAccountBalances(accountId)).map((b) => normalizeBalance(b));
	}
	async getTransactions(accountId) {
		try {
			return (await fetchTransactions(accountId)).map((t) => normalizeTransaction(t));
		} catch {
			return getTransactions(accountId);
		}
	}
	async getStatus() {
		try {
			const accounts = await this.getAccounts();
			const test = await this.testConnection();
			return {
				connected: test.ok,
				lastSyncAt: accounts[0]?.syncedAt ?? null,
				accountsCount: accounts.length,
				transactionsCount: 0,
				error: test.ok ? null : test.message
			};
		} catch (e) {
			return {
				connected: false,
				lastSyncAt: null,
				accountsCount: 0,
				transactionsCount: 0,
				error: e.message
			};
		}
	}
};
var bankingService = new BankingService();
//#endregion
export { getTransactions as a, syncAll as c, getBalances as i, upsertAccounts as l, getAccountById as n, raw_api_exports as o, getAccounts as r, service_B6DOwWng_exports as s, bankingService as t };
