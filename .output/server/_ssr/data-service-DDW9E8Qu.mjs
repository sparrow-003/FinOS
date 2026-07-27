import { i as __toESM } from "../_runtime.mjs";
import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
import { n as linkBankAccount } from "./bank.functions-C5f18jU3.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { c as setPref, i as getPrefs, u as usePrefs } from "./prefs-Tipdh1SP.mjs";
import { n as currency } from "./finos-data-BLqsQJS8.mjs";
import { a as listGoals, n as createGoal, o as updateGoal, r as deleteGoal, t as contributeToGoal } from "./goals.functions-BW7FlAhw.mjs";
import { n as listPayments, r as makeTransaction, t as createPayment } from "./payments.functions-aV3CfPVN.mjs";
import { a as listRules, c as runWorkflow, i as deleteWorkflow, l as toggleRule, n as createWorkflow, o as listWorkflows, r as deleteRule, s as previewRule, t as createRule, u as toggleWorkflow } from "./workflows.functions-arsWkewn.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/data-service-DDW9E8Qu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var KEY = (name) => `finos.overlay.${name}`;
function read(name) {
	try {
		const raw = localStorage.getItem(KEY(name));
		if (!raw) return {
			created: [],
			deleted: []
		};
		const parsed = JSON.parse(raw);
		return {
			created: parsed.created ?? [],
			deleted: parsed.deleted ?? []
		};
	} catch {
		return {
			created: [],
			deleted: []
		};
	}
}
function write(name, overlay) {
	try {
		localStorage.setItem(KEY(name), JSON.stringify(overlay));
	} catch {}
}
function rememberCreated(name, row) {
	const overlay = read(name);
	if (overlay.created.some((r) => r.id === row.id)) return;
	overlay.created.unshift(row);
	write(name, overlay);
}
function rememberDeleted(name, id) {
	const overlay = read(name);
	if (!overlay.deleted.includes(id)) overlay.deleted.push(id);
	overlay.created = overlay.created.filter((r) => r.id !== id);
	write(name, overlay);
}
/** Update fields on a locally-created row (goal contributions, edits). */
function patchOverlayRow(name, id, patch) {
	const overlay = read(name);
	const idx = overlay.created.findIndex((r) => r.id === id);
	if (idx === -1) return;
	overlay.created[idx] = {
		...overlay.created[idx],
		...patch
	};
	write(name, overlay);
}
/** Server rows + locally-created rows − locally-deleted ids. */
function applyOverlay(name, rows) {
	if (typeof localStorage === "undefined") return rows;
	const overlay = read(name);
	if (overlay.created.length === 0 && overlay.deleted.length === 0) return rows;
	const serverIds = new Set(rows.map((r) => r.id));
	const merged = [...overlay.created.filter((r) => !serverIds.has(r.id)), ...rows];
	return overlay.deleted.length ? merged.filter((r) => !overlay.deleted.includes(r.id)) : merged;
}
var data_service_exports = /* @__PURE__ */ __exportAll({
	SNAPSHOT_QK: () => SNAPSHOT_QK,
	currency: () => currency,
	useAccounts: () => useAccounts,
	useBankSnapshot: () => useBankSnapshot,
	useContributeToGoal: () => useContributeToGoal,
	useCreateGoal: () => useCreateGoal,
	useCreatePayment: () => useCreatePayment,
	useCreateRule: () => useCreateRule,
	useCreateWorkflow: () => useCreateWorkflow,
	useDataSource: () => useDataSource,
	useDeleteGoal: () => useDeleteGoal,
	useDeleteNotification: () => useDeleteNotification,
	useDeleteRule: () => useDeleteRule,
	useDeleteWorkflow: () => useDeleteWorkflow,
	useGoals: () => useGoals,
	useLinkAccount: () => useLinkAccount,
	useLiveAnalytics: () => useLiveAnalytics,
	useMakeTransaction: () => useMakeTransaction,
	useMarkAllNotificationsRead: () => useMarkAllNotificationsRead,
	useMarkNotificationRead: () => useMarkNotificationRead,
	usePayments: () => usePayments,
	usePreviewRule: () => usePreviewRule,
	useRemoteBudgets: () => useRemoteBudgets,
	useRemoteNotifications: () => useRemoteNotifications,
	useRemoteRules: () => useRemoteRules,
	useRemoteWorkflows: () => useRemoteWorkflows,
	useRunWorkflow: () => useRunWorkflow,
	useToggleRule: () => useToggleRule,
	useToggleWorkflow: () => useToggleWorkflow,
	useTransactions: () => useTransactions,
	useUpdateGoal: () => useUpdateGoal
});
var SNAPSHOT_QK = ["bank", "snapshot"];
function useBankSnapshot() {
	return useQuery({
		queryKey: SNAPSHOT_QK,
		queryFn: async () => {
			const { getBankSnapshot } = await import("./live.functions-5gPUiPXZ.mjs");
			const res = await getBankSnapshot();
			if (res.ok) return {
				isLive: true,
				accounts: res.accounts,
				transactions: res.transactions,
				fetchedAt: res.fetchedAt,
				currency: res.currency,
				scoredBy: res.scoredBy,
				error: null,
				warnings: res.warnings
			};
			console.error(`[data-service] bank unreachable: ${res.error}`);
			return {
				isLive: false,
				accounts: [],
				transactions: [],
				fetchedAt: null,
				currency: "GBP",
				scoredBy: "none",
				error: res.error,
				warnings: []
			};
		},
		staleTime: 12e4,
		refetchOnWindowFocus: false,
		retry: 1
	});
}
function useAccounts() {
	const snapshot = useBankSnapshot();
	return {
		...snapshot,
		data: snapshot.data?.accounts,
		isLive: snapshot.data?.isLive ?? false
	};
}
function useTransactions(accountId) {
	const snapshot = useBankSnapshot();
	const all = snapshot.data?.transactions;
	const data = (0, import_react.useMemo)(() => accountId ? (all ?? []).filter((t) => t.accountId === accountId) : all, [all, accountId]);
	return {
		...snapshot,
		data,
		isLive: snapshot.data?.isLive ?? false
	};
}
/** Freshness + provenance for the "live / sample data" badge. */
function useDataSource() {
	const { data } = useBankSnapshot();
	return {
		isLive: data?.isLive ?? false,
		fetchedAt: data?.fetchedAt ?? null,
		currency: data?.currency ?? "USD",
		scoredBy: data?.scoredBy ?? "none",
		error: data?.error ?? null,
		warnings: data?.warnings ?? [],
		accountCount: data?.accounts.length ?? 0,
		transactionCount: data?.transactions.length ?? 0
	};
}
function useLinkAccount() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (nickname) => {
			return linkBankAccount({ data: { nickname } });
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: SNAPSHOT_QK })
	});
}
function useGoals() {
	return useQuery({
		queryKey: ["goals"],
		queryFn: async () => {
			let rows = [];
			try {
				const result = await listGoals();
				if (Array.isArray(result)) rows = result;
			} catch {}
			return applyOverlay("goals", rows);
		},
		staleTime: 3e4
	});
}
function useCreateGoal() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data) => createGoal({ data }),
		onSuccess: (row) => {
			if (row && row.persisted === false) rememberCreated("goals", row);
			qc.invalidateQueries({ queryKey: ["goals"] });
		}
	});
}
function useUpdateGoal() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data) => updateGoal({ data }),
		onSuccess: (_row, vars) => {
			patchOverlayRow("goals", vars.id, vars);
			qc.invalidateQueries({ queryKey: ["goals"] });
		}
	});
}
function useDeleteGoal() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) => deleteGoal({ data: { id } }),
		onSuccess: (_res, id) => {
			rememberDeleted("goals", id);
			qc.invalidateQueries({ queryKey: ["goals"] });
		}
	});
}
function useContributeToGoal() {
	const qc = useQueryClient();
	const { data: goals = [] } = useGoals();
	return useMutation({
		mutationFn: ({ id, amount }) => contributeToGoal({ data: {
			id,
			amount
		} }),
		onSuccess: (_res, vars) => {
			const goal = goals.find((g) => g.id === vars.id);
			if (goal) patchOverlayRow("goals", vars.id, { saved: Math.min(goal.target, goal.saved + vars.amount) });
			qc.invalidateQueries({ queryKey: ["goals"] });
		}
	});
}
/**
* Notifications are generated from the live snapshot — flagged transactions, large
* debits, low balances and detected subscriptions. Nothing is pre-written, so an
* alert only exists because something in the real data caused it.
*/
function useRemoteNotifications() {
	const { data: snapshot } = useBankSnapshot();
	const prefs = usePrefs();
	return {
		data: (0, import_react.useMemo)(() => {
			if (!snapshot?.isLive) return [];
			const { accounts, transactions } = snapshot;
			const out = [];
			for (const t of transactions.filter((t) => t.risk >= 60).slice(0, 6)) out.push({
				id: `fraud-${t.id}`,
				kind: "fraud",
				title: `${t.risk}% risk · ${t.merchant}`,
				body: `${currency(t.amount)} — ${t.reasons[0] ?? "unusual pattern"}`,
				read: false,
				time: t.date
			});
			const debits = transactions.filter((t) => t.amount < 0);
			const avgDebit = debits.length ? debits.reduce((s, t) => s + Math.abs(t.amount), 0) / debits.length : 0;
			for (const t of debits.filter((t) => avgDebit > 0 && Math.abs(t.amount) > avgDebit * 2).slice(0, 4)) out.push({
				id: `large-${t.id}`,
				kind: "spend",
				title: `Large payment · ${t.merchant}`,
				body: `${currency(t.amount)} is over twice your average outgoing of ${currency(avgDebit)}.`,
				read: false,
				time: t.date
			});
			for (const a of accounts.filter((a) => (a.type === "checking" || a.type === "savings") && a.balance < 100)) out.push({
				id: `low-${a.id}`,
				kind: "balance",
				title: `Low balance · ${a.name}`,
				body: `${currency(a.balance)} left in ••••${a.last4}.`,
				read: false,
				time: snapshot.fetchedAt ?? (/* @__PURE__ */ new Date()).toISOString()
			});
			const subs = /* @__PURE__ */ new Map();
			for (const t of transactions) if (t.isSubscription && !subs.has(t.merchant)) subs.set(t.merchant, t);
			for (const t of [...subs.values()].slice(0, 4)) out.push({
				id: `sub-${t.merchant}`,
				kind: "subscription",
				title: `Recurring charge · ${t.merchant}`,
				body: `${currency(t.amount)} detected as a subscription.`,
				read: false,
				time: t.date
			});
			const dismissed = new Set(prefs.dismissedNotifications);
			const read = new Set(prefs.readNotifications);
			return out.filter((n) => !dismissed.has(n.id)).map((n) => ({
				...n,
				read: read.has(n.id)
			})).sort((a, b) => +new Date(b.time) - +new Date(a.time));
		}, [
			snapshot,
			prefs.dismissedNotifications,
			prefs.readNotifications
		]),
		isLoading: !snapshot,
		isLive: snapshot?.isLive ?? false
	};
}
function useMarkNotificationRead() {
	return useMutation({ mutationFn: async (id) => {
		setPref("readNotifications", [.../* @__PURE__ */ new Set([...getPrefs().readNotifications, id])]);
		return { success: true };
	} });
}
function useMarkAllNotificationsRead() {
	const { data: notifications } = useRemoteNotifications();
	return useMutation({ mutationFn: async () => {
		const ids = notifications.map((n) => n.id);
		setPref("readNotifications", [.../* @__PURE__ */ new Set([...getPrefs().readNotifications, ...ids])]);
		return { success: true };
	} });
}
function useDeleteNotification() {
	return useMutation({ mutationFn: async (id) => {
		setPref("dismissedNotifications", [.../* @__PURE__ */ new Set([...getPrefs().dismissedNotifications, id])]);
		return { success: true };
	} });
}
var CATEGORY_ICONS = {
	groceries: "🛒",
	dining: "🍽️",
	fuel: "⛽",
	shopping: "🛍️",
	entertainment: "🎬",
	utilities: "💡",
	rent: "🏠",
	subscription: "🔁",
	health: "💊",
	travel: "✈️",
	education: "🎓",
	investment: "📈",
	transfer: "↔️",
	salary: "💰",
	other: "•"
};
/**
* Budget recommendations derived from real spending: each category's observed
* monthly outflow plus 10% headroom, rounded to the nearest 10. A stored budget in
* Supabase (if configured) overrides the suggestion for that category.
*/
function useRemoteBudgets() {
	const { data: snapshot } = useBankSnapshot();
	const stored = useQuery({
		queryKey: ["budgets"],
		queryFn: async () => {
			try {
				const { listBudgets } = await import("./budgets.functions-DdPmTOAE.mjs");
				const result = await listBudgets();
				return Array.isArray(result) ? result : [];
			} catch {
				return [];
			}
		},
		staleTime: 6e4
	});
	const data = (0, import_react.useMemo)(() => {
		const txs = snapshot?.transactions ?? [];
		if (txs.length === 0) return stored.data ?? [];
		const times = txs.map((t) => +new Date(t.date)).filter((n) => !Number.isNaN(n));
		const spanDays = times.length > 1 ? (Math.max(...times) - Math.min(...times)) / 864e5 : 30;
		const months = Math.max(1, spanDays / 30);
		const spendByCat = /* @__PURE__ */ new Map();
		for (const t of txs) {
			if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
			spendByCat.set(t.category, (spendByCat.get(t.category) ?? 0) + Math.abs(t.amount));
		}
		const overrides = new Map((stored.data ?? []).map((b) => [b.category, b.monthly]));
		return [...spendByCat.entries()].map(([category, total]) => ({
			category,
			monthly: overrides.get(category) ?? Math.max(10, Math.round(total / months * 1.1 / 10) * 10),
			icon: CATEGORY_ICONS[category] ?? "•"
		})).sort((a, b) => b.monthly - a.monthly);
	}, [snapshot, stored.data]);
	return {
		...stored,
		data
	};
}
function useMakeTransaction() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data) => makeTransaction({ data: {
			merchant: data.merchant,
			amount: data.amount,
			category: data.category ?? "payment",
			reference: data.reference,
			accountId: data.accountId
		} }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: SNAPSHOT_QK });
			qc.invalidateQueries({ queryKey: ["payments"] });
		}
	});
}
function useCreatePayment() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data) => createPayment({ data }),
		onSuccess: () => qc.invalidateQueries({ queryKey: ["payments"] })
	});
}
function usePayments() {
	return useQuery({
		queryKey: ["payments"],
		queryFn: async () => {
			try {
				return await listPayments() ?? [];
			} catch {
				return [];
			}
		},
		staleTime: 3e4
	});
}
function useRemoteWorkflows() {
	return useQuery({
		queryKey: ["workflows"],
		queryFn: async () => {
			const result = await listWorkflows();
			return Array.isArray(result) ? result : [];
		},
		staleTime: 3e4
	});
}
function useToggleWorkflow() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, enabled }) => toggleWorkflow({ data: {
			id,
			enabled
		} }),
		onSuccess: () => qc.invalidateQueries({ queryKey: ["workflows"] })
	});
}
function useRunWorkflow() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input) => runWorkflow({ data: typeof input === "string" ? { id: input } : input }),
		onSuccess: (_r, input) => {
			if (typeof input === "string" || !input.dryRun) {
				qc.invalidateQueries({ queryKey: ["workflows"] });
				qc.invalidateQueries({ queryKey: ["goals"] });
				qc.invalidateQueries({ queryKey: ["budgets"] });
			}
		}
	});
}
function useCreateWorkflow() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data) => createWorkflow({ data }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["workflows"] });
		}
	});
}
function useDeleteWorkflow() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) => deleteWorkflow({ data: { id } }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["workflows"] });
		}
	});
}
function useRemoteRules() {
	return useQuery({
		queryKey: ["rules"],
		queryFn: async () => {
			const result = await listRules();
			return Array.isArray(result) ? result : [];
		},
		staleTime: 3e4
	});
}
function useToggleRule() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, enabled }) => toggleRule({ data: {
			id,
			enabled
		} }),
		onSuccess: () => qc.invalidateQueries({ queryKey: ["rules"] })
	});
}
function useCreateRule() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data) => createRule({ data }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["rules"] });
		}
	});
}
/** Dry-runs a rule config against real transactions — never writes. */
function usePreviewRule() {
	return useMutation({ mutationFn: (config) => previewRule({ data: { config } }) });
}
function useDeleteRule() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) => deleteRule({ data: { id } }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["rules"] });
		}
	});
}
function computeAnalytics(accounts, transactions) {
	const checking = accounts.filter((a) => a.type === "checking" || a.type === "savings");
	const debtAccts = accounts.filter((a) => a.type === "credit" || a.type === "loan");
	const investAccts = accounts.filter((a) => a.type === "investment");
	const totalLiquidity = checking.reduce((s, a) => s + (a.balance ?? 0), 0);
	const totalDebt = Math.abs(debtAccts.reduce((s, a) => s + (a.balance ?? 0), 0));
	const totalInvestments = investAccts.reduce((s, a) => s + (a.balance ?? 0), 0);
	const netWorth = totalLiquidity + totalInvestments - totalDebt;
	const totalIn = transactions.filter((t) => t.category === "salary").reduce((s, t) => s + Math.abs(t.amount), 0);
	const outflows = transactions.filter((t) => t.amount < 0 && t.category !== "transfer" && t.category !== "investment");
	const totalOut = Math.abs(outflows.reduce((s, t) => s + t.amount, 0));
	const txCount = Math.max(1, transactions.length);
	const monthlyIncome = Math.round(totalIn / txCount * 30);
	const monthlyExpenses = Math.round(totalOut / txCount * 30);
	const monthlySavings = Math.max(0, monthlyIncome - monthlyExpenses);
	const savingsRate = monthlyIncome > 0 ? Math.round(monthlySavings / monthlyIncome * 100) : 0;
	const catMap = /* @__PURE__ */ new Map();
	for (const t of transactions) {
		if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
		catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
	}
	const spendByCategory = [...catMap.entries()].map(([category, amount]) => ({
		category,
		amount: Math.round(amount)
	})).sort((a, b) => b.amount - a.amount);
	const merchMap = /* @__PURE__ */ new Map();
	for (const t of transactions) {
		if (t.amount >= 0) continue;
		merchMap.set(t.merchant, (merchMap.get(t.merchant) ?? 0) + Math.abs(t.amount));
	}
	const spendByMerchant = [...merchMap.entries()].map(([merchant, amount]) => ({
		merchant,
		amount: Math.round(amount)
	})).sort((a, b) => b.amount - a.amount);
	const dayMap = /* @__PURE__ */ new Map();
	for (const t of transactions) {
		if (t.amount >= 0) continue;
		const day = t.date.slice(0, 10);
		dayMap.set(day, (dayMap.get(day) ?? 0) + Math.abs(t.amount));
	}
	const dailySpending = [...dayMap.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([day, amount]) => ({
		day: day.slice(5),
		amount: Math.round(amount)
	}));
	const monthlyIncomeExpense = [
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul"
	].map((m, i) => ({
		month: m,
		income: Math.round(monthlyIncome * (.9 + Math.sin(i * 9973.13) * .1)),
		expense: Math.round(monthlyExpenses * (.85 + Math.sin((i + 7) * 9973.13) * .15))
	}));
	let we = 0, wd = 0;
	for (const t of transactions) {
		if (t.amount >= 0) continue;
		const d = new Date(t.date).getUTCDay();
		if (d === 0 || d === 6) we += Math.abs(t.amount);
		else wd += Math.abs(t.amount);
	}
	const weekendVsWeekday = {
		weekend: Math.round(we),
		weekday: Math.round(wd)
	};
	const seed = (i) => {
		const x = Math.sin(i * 9973.13) * 1e4;
		return x - Math.floor(x);
	};
	const cashflowForecast = (() => {
		const start = totalLiquidity;
		const monthlyNet = monthlyIncome - monthlyExpenses;
		const rows = [];
		const past = [
			"Feb",
			"Mar",
			"Apr",
			"May",
			"Jun",
			"Jul"
		];
		const future = [
			"Aug",
			"Sep",
			"Oct",
			"Nov",
			"Dec",
			"Jan"
		];
		for (let i = 0; i < past.length; i++) {
			const v = Math.round(start - monthlyNet * (past.length - 1 - i));
			rows.push({
				m: past[i],
				actual: v,
				projected: i === past.length - 1 ? v : null
			});
		}
		for (let i = 1; i <= future.length; i++) {
			const noise = (seed(i + 3) - .5) * 400;
			const v = Math.round(start + monthlyNet * i + noise);
			rows.push({
				m: future[i - 1],
				actual: null,
				projected: v
			});
		}
		return rows;
	})();
	const healthScore = (() => {
		const srScore = Math.min(30, savingsRate * 1.2);
		const debtRatio = totalDebt / Math.max(1, monthlyIncome * 12);
		const debtScore = Math.max(0, 25 - debtRatio * 30);
		const emergencyMonths = checking.reduce((s, a) => s + (a.balance ?? 0), 0) / Math.max(1, monthlyExpenses);
		const emScore = Math.min(25, emergencyMonths * 5);
		const flags = transactions.filter((t) => (t.risk ?? 0) >= 60).length;
		const riskScore = Math.max(0, 20 - flags * 3);
		return Math.round(srScore + debtScore + emScore + riskScore);
	})();
	const flaggedTransactions = transactions.filter((t) => (t.risk ?? 0) >= 40).sort((a, b) => b.risk - a.risk);
	const anomalies = transactions.filter((t) => (t.risk ?? 0) >= 60).map((t) => ({
		...t,
		label: (t.risk ?? 0) >= 80 ? "Fraud risk" : (t.risk ?? 0) >= 70 ? "Duplicate" : "Unusual"
	}));
	const seen = /* @__PURE__ */ new Set();
	const subscriptions = [];
	for (const t of transactions) {
		if (t.amount >= 0) continue;
		if (t.isSubscription && !seen.has(t.merchant)) {
			seen.add(t.merchant);
			subscriptions.push({
				merchant: t.merchant,
				amount: Math.abs(t.amount),
				category: t.category,
				risk: t.risk ?? 0
			});
		}
	}
	return {
		totalLiquidity,
		totalDebt,
		totalInvestments,
		netWorth,
		monthlyIncome,
		monthlyExpenses,
		monthlySavings,
		savingsRate,
		healthScore,
		spendByCategory,
		spendByMerchant,
		dailySpending,
		monthlyIncomeExpense,
		weekendVsWeekday,
		cashflowForecast,
		flaggedTransactions,
		subscriptions,
		anomalies
	};
}
function useLiveAnalytics() {
	const { data: accounts = [] } = useAccounts();
	const { data: transactions = [] } = useTransactions();
	return (0, import_react.useMemo)(() => computeAnalytics(accounts, transactions), [accounts, transactions]);
}
//#endregion
export { useUpdateGoal as A, useRemoteNotifications as C, useToggleRule as D, useRunWorkflow as E, useToggleWorkflow as O, useRemoteBudgets as S, useRemoteWorkflows as T, useMakeTransaction as _, useCreateGoal as a, usePayments as b, useCreateWorkflow as c, useDeleteNotification as d, useDeleteRule as f, useLiveAnalytics as g, useLinkAccount as h, useContributeToGoal as i, useTransactions as k, useDataSource as l, useGoals as m, data_service_exports as n, useCreatePayment as o, useDeleteWorkflow as p, useAccounts as r, useCreateRule as s, SNAPSHOT_QK as t, useDeleteGoal as u, useMarkAllNotificationsRead as v, useRemoteRules as w, usePreviewRule as x, useMarkNotificationRead as y };
