//#region node_modules/.nitro/vite/services/ssr/assets/export-BlqGvk_H.js
function toCsv(rows, headers) {
	if (rows.length === 0) return "";
	const cols = headers ?? Object.keys(rows[0]);
	const cell = (v) => {
		const s = v === null || v === void 0 ? "" : String(v);
		return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, "\"\"")}"` : s;
	};
	return [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
}
function downloadText(filename, text, mime = "text/csv;charset=utf-8") {
	const blob = new Blob([mime.startsWith("text/csv") ? "﻿" + text : text], { type: mime });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
function downloadCsv(filename, rows, headers) {
	const csv = toCsv(rows, headers);
	downloadText(filename.endsWith(".csv") ? filename : `${filename}.csv`, csv);
	return rows.length;
}
var slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
/** Bytes a CSV would occupy — so the UI can show a real size, not "2.4 MB". */
function csvSize(rows) {
	const bytes = new TextEncoder().encode(toCsv(rows)).length;
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
var txRows = (txs) => txs.map((t) => ({
	date: t.date,
	merchant: t.merchant,
	category: t.category,
	amount: t.amount,
	direction: t.amount < 0 ? "debit" : "credit",
	account: t.accountId ?? "",
	subscription: t.isSubscription ? "yes" : "no",
	risk: t.risk ?? 0
}));
var accountRows = (accounts) => accounts.map((a) => ({
	account: a.name,
	type: a.type,
	institution: a.institution ?? "",
	mask: a.mask ?? "",
	balance: a.balance,
	currency: a.currency ?? "USD"
}));
var categoryRows = (txs) => {
	const map = /* @__PURE__ */ new Map();
	for (const t of txs) {
		if (t.amount >= 0) continue;
		const slot = map.get(t.category) ?? {
			amount: 0,
			count: 0
		};
		slot.amount += Math.abs(t.amount);
		slot.count += 1;
		map.set(t.category, slot);
	}
	return [...map.entries()].sort((a, b) => b[1].amount - a[1].amount).map(([category, v]) => ({
		category,
		transactions: v.count,
		total: v.amount.toFixed(2)
	}));
};
var subscriptionRows = (txs) => {
	const seen = /* @__PURE__ */ new Map();
	for (const t of txs) {
		if (!t.isSubscription || t.amount >= 0) continue;
		const slot = seen.get(t.merchant) ?? {
			merchant: t.merchant,
			category: t.category,
			amount: Math.abs(t.amount),
			charges: 0,
			last: t.date
		};
		slot.charges += 1;
		if (t.date > slot.last) slot.last = t.date;
		seen.set(t.merchant, slot);
	}
	return [...seen.values()].sort((a, b) => b.amount - a.amount).map((s) => ({
		merchant: s.merchant,
		category: s.category,
		monthly: s.amount.toFixed(2),
		charges: s.charges,
		last_charge: s.last
	}));
};
var monthlyRows = (txs) => {
	const map = /* @__PURE__ */ new Map();
	for (const t of txs) {
		const month = String(t.date).slice(0, 7);
		const slot = map.get(month) ?? {
			income: 0,
			expense: 0,
			count: 0
		};
		if (t.amount >= 0) slot.income += t.amount;
		else slot.expense += Math.abs(t.amount);
		slot.count += 1;
		map.set(month, slot);
	}
	return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, v]) => ({
		month,
		transactions: v.count,
		income: v.income.toFixed(2),
		expense: v.expense.toFixed(2),
		net: (v.income - v.expense).toFixed(2)
	}));
};
//#endregion
export { monthlyRows as a, txRows as c, downloadCsv as i, categoryRows as n, slug as o, csvSize as r, subscriptionRows as s, accountRows as t };
