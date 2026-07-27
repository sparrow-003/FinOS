import { i as __toESM } from "../_runtime.mjs";
import { _ as useNavigate, m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { c as setPref, u as usePrefs } from "./prefs-Tipdh1SP.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assistant-BxgS8bh4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
function ctor() {
	if (typeof window === "undefined") return null;
	const w = window;
	return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}
function isSpeechSupported() {
	return ctor() !== null;
}
function isSynthesisSupported() {
	return typeof window !== "undefined" && "speechSynthesis" in window;
}
/** Human-readable reason, since the raw API errors are single words. */
function describeSpeechError(code) {
	switch (code) {
		case "not-allowed":
		case "service-not-allowed": return "Microphone permission was blocked. Allow it in your browser's site settings.";
		case "no-speech": return "I didn't catch anything — try speaking a little closer to the mic.";
		case "audio-capture": return "No microphone was found.";
		case "network": return "Speech recognition needs a network connection.";
		case "aborted": return "Listening stopped.";
		default: return `Speech recognition error: ${code}`;
	}
}
/**
* `continuous` keeps the session open between sentences, and because Chrome still
* fires `onend` after a pause we restart automatically until `stop()` is called.
* Without that restart, hands-free mode dies after the first silence.
*/
function createRecognizer(lang = "en-US", { continuous = true } = {}) {
	const Ctor = ctor();
	if (!Ctor) throw new Error("SpeechRecognition is not available in this browser");
	const recognition = new Ctor();
	recognition.lang = lang;
	recognition.continuous = continuous;
	recognition.interimResults = true;
	recognition.maxAlternatives = 1;
	let onResult = null;
	let onInterim = null;
	let onError = null;
	let onEnd = null;
	let wantRunning = false;
	let running = false;
	recognition.onstart = () => {
		running = true;
	};
	recognition.onresult = (event) => {
		let interim = "";
		for (let i = event.resultIndex; i < event.results.length; i++) {
			const result = event.results[i];
			const text = result[0]?.transcript ?? "";
			if (result.isFinal) {
				const finalText = text.trim();
				if (finalText) onResult?.(finalText);
			} else interim += text;
		}
		if (interim.trim()) onInterim?.(interim.trim());
	};
	recognition.onerror = (event) => {
		if (event.error === "no-speech" && wantRunning) return;
		if (event.error === "aborted") return;
		onError?.(describeSpeechError(event.error), event.error);
		if (event.error === "not-allowed" || event.error === "service-not-allowed" || event.error === "audio-capture") wantRunning = false;
	};
	recognition.onend = () => {
		running = false;
		if (wantRunning) try {
			recognition.start();
			running = true;
			return;
		} catch {
			wantRunning = false;
		}
		onEnd?.();
	};
	return {
		start: () => {
			wantRunning = true;
			if (running) return;
			try {
				recognition.start();
			} catch {}
		},
		stop: () => {
			wantRunning = false;
			try {
				recognition.stop();
			} catch {}
		},
		onResult: (cb) => {
			onResult = cb;
		},
		onInterim: (cb) => {
			onInterim = cb;
		},
		onError: (cb) => {
			onError = cb;
		},
		onEnd: (cb) => {
			onEnd = cb;
		},
		isRunning: () => running
	};
}
var cachedVoices = [];
function loadVoices() {
	if (!isSynthesisSupported()) return [];
	if (cachedVoices.length) return cachedVoices;
	cachedVoices = speechSynthesis.getVoices();
	return cachedVoices;
}
if (typeof window !== "undefined" && "speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => {
	cachedVoices = speechSynthesis.getVoices();
};
/** Prefer a natural local voice for the language over the robotic default. */
function pickVoice(lang) {
	const voices = loadVoices();
	if (!voices.length) return void 0;
	const base = lang.split("-")[0];
	const preferred = [
		"Google",
		"Natural",
		"Neural",
		"Samantha",
		"Daniel",
		"Aria"
	];
	const sameLang = voices.filter((v) => v.lang.startsWith(base));
	for (const name of preferred) {
		const hit = sameLang.find((v) => v.name.includes(name));
		if (hit) return hit;
	}
	return sameLang.find((v) => v.localService) ?? sameLang[0];
}
/** Strips markdown so the synthesiser doesn't read asterisks and pipes aloud. */
function speechFriendly(text) {
	return text.replace(/```[\s\S]*?```/g, " code block ").replace(/\|/g, " ").replace(/[*_#>`]/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/•/g, ", ").replace(/\s+/g, " ").trim();
}
function stopSpeaking() {
	if (!isSynthesisSupported()) return;
	speechSynthesis.cancel();
}
/**
* Speaks `text`, resolving when finished. Long answers are chunked at sentence
* boundaries because Chrome truncates very long utterances.
*/
function speak(text, lang = "en-US", { maxChars = 700 } = {}) {
	if (!isSynthesisSupported()) return Promise.resolve();
	const clean = speechFriendly(text).slice(0, maxChars);
	if (!clean) return Promise.resolve();
	stopSpeaking();
	const chunks = clean.match(/[^.!?]+[.!?]*/g)?.reduce((acc, sentence) => {
		const last = acc[acc.length - 1];
		if (last && (last + sentence).length < 180) acc[acc.length - 1] = last + sentence;
		else acc.push(sentence);
		return acc;
	}, []) ?? [clean];
	const voice = pickVoice(lang);
	return new Promise((resolve) => {
		let index = 0;
		const next = () => {
			if (index >= chunks.length) return resolve();
			const utterance = new SpeechSynthesisUtterance(chunks[index++].trim());
			utterance.lang = lang;
			if (voice) utterance.voice = voice;
			utterance.rate = 1.02;
			utterance.pitch = 1;
			utterance.onend = next;
			utterance.onerror = () => resolve();
			speechSynthesis.speak(utterance);
		};
		next();
	});
}
var tools = /* @__PURE__ */ new Map();
function def(name, description, params, required, handler) {
	return {
		definition: {
			type: "function",
			function: {
				name,
				description,
				parameters: {
					type: "object",
					properties: params,
					required
				}
			}
		},
		handler
	};
}
function fmt(n) {
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD"
	}).format(n);
}
function listify(items) {
	if (items.length === 0) return "(none)";
	return items.map((s) => `  • ${s}`).join("\n");
}
function num(v, label, min, max) {
	const n = typeof v === "number" ? v : Number(v);
	if (!Number.isFinite(n)) throw new Error(`${label} must be a number, got "${String(v)}"`);
	if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}, got ${n}`);
	return n;
}
function str(v, label, max = 120) {
	const s = String(v ?? "").trim();
	if (!s) throw new Error(`${label} is required`);
	return s.slice(0, max);
}
/** Upper bound on a single agent-initiated payment. */
var MAX_PAYMENT = 25e3;
var SNAPSHOT_TTL_MS = 3e4;
var snapshotCache = null;
var snapshotInFlight = null;
async function fetchSnapshot() {
	const { getBankSnapshot } = await import("./live.functions-5gPUiPXZ.mjs");
	return getBankSnapshot();
}
async function loadSnapshot() {
	if (snapshotCache && Date.now() - snapshotCache.at < SNAPSHOT_TTL_MS) return snapshotCache.value;
	if (snapshotInFlight) return snapshotInFlight;
	snapshotInFlight = fetchSnapshot().then((value) => {
		if (value.ok) snapshotCache = {
			at: Date.now(),
			value
		};
		return value;
	}).finally(() => {
		snapshotInFlight = null;
	});
	return snapshotInFlight;
}
/** Called by write tools so the next read reflects what just changed. */
function invalidateSnapshot() {
	snapshotCache = null;
}
tools.set("getAccounts", def("getAccounts", "DEPRECATED — use getBalanceSnapshot instead which returns structured data ready for charts", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const data = snap.accounts.map((a) => ({
		name: a.name,
		type: a.type,
		balance: Math.round(a.balance),
		last4: a.last4,
		limit: a.limit ?? null
	}));
	const totalLiquid = data.filter((a) => a.type === "checking" || a.type === "savings").reduce((s, a) => s + a.balance, 0);
	const totalDebt = Math.abs(data.filter((a) => a.type === "credit" || a.type === "loan").reduce((s, a) => s + a.balance, 0));
	const lines = data.map((a) => `${a.name} (••••${a.last4}) — ${a.type} — ${fmt(a.balance)}${a.limit ? ` / limit ${fmt(a.limit)}` : ""}`);
	return `You have ${data.length} account(s):\n${listify(lines)}\n\nDATA: ${JSON.stringify({
		accounts: data,
		totalLiquid,
		totalDebt
	})}`;
}));
tools.set("getTransactions", def("getTransactions", "Get recent transactions with optional filters for account, category, date range, or merchant search", {
	accountId: {
		type: "string",
		description: "Optional account ID to filter by"
	},
	category: {
		type: "string",
		description: "Optional category to filter by (groceries, dining, fuel, shopping, etc.)"
	},
	search: {
		type: "string",
		description: "Search term to match against merchant names"
	},
	days: {
		type: "number",
		description: "Number of recent days to fetch (default 30)"
	},
	limit: {
		type: "number",
		description: "Maximum transactions to return (default 20)"
	}
}, void 0, async (args) => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	let txs = snap.transactions;
	const daysAgo = args.days ?? 30;
	const cutoff = (/* @__PURE__ */ new Date(Date.now() - daysAgo * 864e5)).toISOString();
	txs = txs.filter((t) => t.date >= cutoff);
	if (args.accountId) txs = txs.filter((t) => t.accountId === args.accountId);
	if (args.category) txs = txs.filter((t) => t.category === args.category);
	if (args.search) {
		const q = args.search.toLowerCase();
		txs = txs.filter((t) => t.merchant.toLowerCase().includes(q));
	}
	const limit = args.limit ?? 20;
	txs = txs.slice(0, limit);
	if (txs.length === 0) return "No transactions found matching your criteria.";
	const lines = txs.map((t) => `${t.date.slice(0, 10)} | ${t.merchant.padEnd(22)} | ${fmt(t.amount).padStart(10)} | ${t.category}${t.risk >= 60 ? " ⚠️" : ""}`);
	const txnData = txs.map((t) => ({
		date: t.date?.slice(0, 10),
		merchant: t.merchant,
		amount: Math.round(t.amount),
		category: t.category,
		risk: t.risk ?? 0
	}));
	return `Found ${txs.length} transaction(s):\n${lines.join("\n")}\n\nDATA: ${JSON.stringify({
		transactions: txnData,
		count: txs.length
	})}`;
}));
tools.set("getAnalytics", def("getAnalytics", "Get a complete financial analytics summary including income, expenses, savings rate, net worth, and health score", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const { useLiveAnalytics } = await import("./data-service-DDW9E8Qu.mjs").then((n) => n.n);
	const { accounts, transactions } = snap;
	const liquidity = accounts.filter((a) => a.type === "checking" || a.type === "savings").reduce((s, a) => s + a.balance, 0);
	const debt = Math.abs(accounts.filter((a) => a.type === "credit" || a.type === "loan").reduce((s, a) => s + a.balance, 0));
	const investments = accounts.filter((a) => a.type === "investment").reduce((s, a) => s + a.balance, 0);
	const netWorth = liquidity + investments - debt;
	const totalIn = transactions.filter((t) => t.category === "salary").reduce((s, t) => s + Math.abs(t.amount), 0);
	const outflows = transactions.filter((t) => t.amount < 0 && t.category !== "transfer" && t.category !== "investment");
	const totalOut = Math.abs(outflows.reduce((s, t) => s + t.amount, 0));
	const txCount = Math.max(1, transactions.length);
	const monthlyIncome = Math.round(totalIn / txCount * 30);
	const monthlyExpenses = Math.round(totalOut / txCount * 30);
	const monthlySavings = Math.max(0, monthlyIncome - monthlyExpenses);
	const savingsRate = monthlyIncome > 0 ? Math.round(monthlySavings / monthlyIncome * 100) : 0;
	const srScore = Math.min(30, savingsRate * 1.2);
	const debtRatio = debt / Math.max(1, monthlyIncome * 12);
	const debtScore = Math.max(0, 25 - debtRatio * 30);
	const emMonths = liquidity / Math.max(1, monthlyExpenses);
	const emScore = Math.min(25, emMonths * 5);
	const flags = transactions.filter((t) => (t.risk ?? 0) >= 60).length;
	const riskScore = Math.max(0, 20 - flags * 3);
	const healthScore = Math.round(srScore + debtScore + emScore + riskScore);
	return `${[
		`**Financial Summary**`,
		``,
		`Net Worth: ${fmt(netWorth)} (Liquidity: ${fmt(liquidity)}, Debt: ${fmt(debt)}, Investments: ${fmt(investments)})`,
		`Monthly Income: ${fmt(monthlyIncome)}`,
		`Monthly Expenses: ${fmt(monthlyExpenses)}`,
		`Monthly Savings: ${fmt(monthlySavings)} (${savingsRate}% rate)`,
		`Health Score: ${healthScore}/100`,
		`Flagged Transactions: ${flags}`
	].join("\n")}\n\nDATA: ${JSON.stringify({
		netWorth: {
			total: Math.round(netWorth),
			liquidity: Math.round(liquidity),
			debt: Math.round(debt),
			investments: Math.round(investments)
		},
		monthly: {
			income: Math.round(monthlyIncome),
			expenses: Math.round(monthlyExpenses),
			savings: Math.round(monthlySavings),
			savingsRate
		},
		healthScore: Math.min(100, Math.max(0, healthScore)),
		flaggedCount: flags
	})}`;
}));
tools.set("getBudgets", def("getBudgets", "Get all spending budgets by category with monthly limits and current spending", {}, void 0, async () => {
	try {
		const { listBudgets } = await import("./budgets.functions-DdPmTOAE.mjs");
		const budgets = await listBudgets();
		if (!budgets || budgets.length === 0) return "No budgets set up yet.";
		const snap = await loadSnapshot();
		const catMap = /* @__PURE__ */ new Map();
		if (snap.ok) for (const t of snap.transactions) {
			if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
			catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
		}
		const lines = budgets.map((b) => `${b.category}: ${fmt(b.monthly)}/month`);
		const data = budgets.map((b) => ({
			category: b.category,
			limit: Math.round(b.monthly),
			spent: Math.round(catMap.get(b.category) ?? 0)
		}));
		return `Budgets:\n${listify(lines)}\n\nDATA: ${JSON.stringify({ budgets: data })}`;
	} catch {
		return "Unable to fetch budgets.";
	}
}));
tools.set("getGoals", def("getGoals", "Get all savings goals with progress, target amounts, and deadlines", {}, void 0, async () => {
	try {
		const { listGoals } = await import("./goals.functions-BW7FlAhw.mjs").then((n) => n.i).then((n) => n.i);
		const goals = await listGoals();
		if (!goals || goals.length === 0) return "No savings goals set up yet.\n\nDATA: " + JSON.stringify({
			goals: [],
			count: 0
		});
		const lines = goals.map((g) => {
			const pct = g.target > 0 ? Math.round(g.saved / g.target * 100) : 0;
			return `${g.name} — ${fmt(g.saved)} / ${fmt(g.target)} (${pct}%) — due ${g.deadline?.slice(0, 10) ?? "N/A"}`;
		});
		const goalData = goals.map((g) => ({
			name: g.name,
			saved: Math.round(g.saved),
			target: Math.round(g.target),
			progress: g.target > 0 ? Math.round(g.saved / g.target * 100) : 0,
			deadline: g.deadline?.slice(0, 10) ?? null
		}));
		return `Savings Goals:\n${listify(lines)}\n\nDATA: ${JSON.stringify({
			goals: goalData,
			count: goals.length
		})}`;
	} catch {
		return "Unable to fetch goals.";
	}
}));
tools.set("getWorkflows", def("getWorkflows", "Get all automation workflows with their trigger, action, and status", {}, void 0, async () => {
	try {
		const { listWorkflows } = await import("./workflows.functions-arsWkewn.mjs").then((n) => n.d).then((n) => n.d);
		const workflows = await listWorkflows();
		if (!workflows || workflows.length === 0) return "No workflows configured.";
		return `Automation Workflows:\n${listify(workflows.map((w) => `${w.name}: "${w.trigger}" → "${w.action}" [${w.enabled ? "ON" : "OFF"}] (${w.runs} runs)`))}`;
	} catch {
		return "Unable to fetch workflows.";
	}
}));
tools.set("getRules", def("getRules", "Get all transaction categorization and alert rules", {}, void 0, async () => {
	try {
		const { listRules } = await import("./workflows.functions-arsWkewn.mjs").then((n) => n.d).then((n) => n.d);
		const rules = await listRules();
		if (!rules || rules.length === 0) return "No rules configured.";
		return `Rules:\n${listify(rules.map((r) => `IF "${r.when}" THEN "${r.then}" [${r.enabled ? "ON" : "OFF"}]`))}`;
	} catch {
		return "Unable to fetch rules.";
	}
}));
tools.set("getFraudAlerts", def("getFraudAlerts", "Get flagged transactions and fraud alerts with risk levels", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const flagged = snap.transactions.filter((t) => (t.risk ?? 0) >= 40);
	if (flagged.length === 0) return "No fraud alerts or flagged transactions.\n\nDATA: " + JSON.stringify({
		alerts: [],
		count: 0
	});
	const lines = flagged.map((t) => `${t.merchant} — ${fmt(t.amount)} — risk ${t.risk}% — ${(t.reasons ?? []).join("; ")}`);
	const alertData = flagged.map((t) => ({
		merchant: t.merchant,
		amount: Math.round(t.amount),
		risk: t.risk,
		reasons: t.reasons ?? []
	}));
	return `Flagged Transactions (${flagged.length}):\n${listify(lines)}\n\nDATA: ${JSON.stringify({
		alerts: alertData,
		count: flagged.length
	})}`;
}));
tools.set("getNotifications", def("getNotifications", "Get recent alerts and notifications about your account activity", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const { accounts, transactions } = snap;
	const out = [];
	for (const t of transactions.filter((t) => (t.risk ?? 0) >= 60).slice(0, 5)) out.push(`⚠️ ${t.risk}% risk — ${t.merchant}: ${fmt(t.amount)}`);
	for (const a of accounts.filter((a) => (a.type === "checking" || a.type === "savings") && a.balance < 100)) out.push(`🔴 Low balance — ${a.name}: ${fmt(a.balance)}`);
	const subs = /* @__PURE__ */ new Set();
	for (const t of transactions) if (t.isSubscription) subs.add(t.merchant);
	for (const s of [...subs].slice(0, 5)) out.push(`🔁 Subscription detected: ${s}`);
	const notifData = out.map((n) => ({ message: n }));
	return out.length ? `Notifications:\n${listify(out)}\n\nDATA: ${JSON.stringify({
		notifications: notifData,
		count: out.length
	})}` : "No new notifications.\n\nDATA: " + JSON.stringify({
		notifications: [],
		count: 0
	});
}));
tools.set("getSpendByCategory", def("getSpendByCategory", "DEPRECATED — use getSpendingBreakdown instead which returns structured data ready for charts", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const catMap = /* @__PURE__ */ new Map();
	for (const t of snap.transactions) {
		if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
		catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
	}
	const sorted = [...catMap.entries()].sort((a, b) => b[1] - a[1]);
	const total = sorted.reduce((s, [_, a]) => s + a, 0);
	const lines = sorted.map(([cat, amt]) => `${cat}: ${fmt(amt)}`);
	const data = sorted.map(([category, amount]) => ({
		category,
		amount: Math.round(amount)
	}));
	return `Spending by Category:\n${listify(lines)}\nTotal: ${fmt(total)}\n\nDATA: ${JSON.stringify({
		categories: data,
		total: Math.round(total)
	})}`;
}));
tools.set("getCashflowForecast", def("getCashflowForecast", "Get projected cashflow forecast showing future balance trends", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const { accounts, transactions } = snap;
	const liquidity = accounts.filter((a) => a.type === "checking" || a.type === "savings").reduce((s, a) => s + a.balance, 0);
	const totalIn = transactions.filter((t) => t.category === "salary").reduce((s, t) => s + Math.abs(t.amount), 0);
	const outflows = transactions.filter((t) => t.amount < 0 && t.category !== "transfer" && t.category !== "investment");
	const totalOut = Math.abs(outflows.reduce((s, t) => s + t.amount, 0));
	const txCount = Math.max(1, transactions.length);
	const monthlyNet = Math.round(totalIn / txCount * 30) - Math.round(totalOut / txCount * 30);
	const months = [
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec",
		"Jan"
	];
	const lines = months.map((m, i) => `${m}: ${fmt(Math.round(liquidity + monthlyNet * (i + 1)))}`);
	const forecastData = months.map((m, i) => ({
		month: m,
		balance: Math.round(liquidity + monthlyNet * (i + 1))
	}));
	return `Cashflow Forecast (current: ${fmt(liquidity)}):\n${listify(lines)}\n\nDATA: ${JSON.stringify({
		currentBalance: Math.round(liquidity),
		monthlyNet: Math.round(monthlyNet),
		forecast: forecastData
	})}`;
}));
tools.set("getSpendingBreakdown", def("getSpendingBreakdown", "Get a structured breakdown of spending by category with exact dollar amounts — use this when the user asks about spending, where their money went, or category breakdowns. The data is ready to use in charts.", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const catMap = /* @__PURE__ */ new Map();
	for (const t of snap.transactions) {
		if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
		catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
	}
	const sorted = [...catMap.entries()].sort((a, b) => b[1] - a[1]);
	const total = sorted.reduce((s, [_, a]) => s + a, 0);
	const data = sorted.map(([category, amount]) => ({
		category,
		amount: Math.round(amount)
	}));
	return `DATA: ${JSON.stringify({
		categories: data,
		total: Math.round(total)
	})}`;
}));
tools.set("getBalanceSnapshot", def("getBalanceSnapshot", "Get a structured snapshot of all account balances with names, types, and amounts — use this when the user asks about their balance, how much money they have, or account overview. Ready for chart rendering.", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const data = snap.accounts.map((a) => ({
		name: a.name,
		type: a.type,
		balance: a.balance,
		last4: a.last4,
		limit: a.limit ?? null
	}));
	const totalLiquid = data.filter((a) => a.type === "checking" || a.type === "savings").reduce((s, a) => s + a.balance, 0);
	const totalDebt = Math.abs(data.filter((a) => a.type === "credit" || a.type === "loan").reduce((s, a) => s + a.balance, 0));
	return `DATA: ${JSON.stringify({
		accounts: data,
		totalLiquid: Math.round(totalLiquid),
		totalDebt: Math.round(totalDebt)
	})}`;
}));
tools.set("getMonthlyTrend", def("getMonthlyTrend", "Get structured monthly income vs expense trend data — use when the user asks about trends, comparisons, cashflow over time, or how their finances are changing month to month. Ready for area/line charts.", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const { transactions } = snap;
	const monthlyMap = /* @__PURE__ */ new Map();
	for (const t of transactions) {
		const month = t.date?.slice(0, 7);
		if (!month) continue;
		if (!monthlyMap.has(month)) monthlyMap.set(month, {
			income: 0,
			expense: 0
		});
		const entry = monthlyMap.get(month);
		if (t.amount > 0 && t.category === "salary") entry.income += t.amount;
		else if (t.amount < 0 && t.category !== "transfer" && t.category !== "investment") entry.expense += Math.abs(t.amount);
	}
	const data = [...monthlyMap.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, v]) => ({
		month,
		income: Math.round(v.income),
		expense: Math.round(v.expense)
	}));
	return `DATA: ${JSON.stringify({ months: data })}`;
}));
tools.set("getBudgetComparison", def("getBudgetComparison", "Get structured budget vs actual spending comparison data — use when the user asks about budgets, overspending, or how their spending compares to limits. Ready for bar charts with two series.", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const catMap = /* @__PURE__ */ new Map();
	for (const t of snap.transactions) {
		if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
		catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
	}
	let budgets = [];
	try {
		const { listBudgets } = await import("./budgets.functions-DdPmTOAE.mjs");
		budgets = await listBudgets();
	} catch {}
	const budgetMap = new Map(budgets.map((b) => [b.category, b.monthly]));
	const data = [.../* @__PURE__ */ new Set([...catMap.keys(), ...budgetMap.keys()])].map((cat) => ({
		category: cat,
		budget: Math.round(budgetMap.get(cat) ?? 0),
		spent: Math.round(catMap.get(cat) ?? 0)
	})).sort((a, b) => b.spent - a.spent);
	return `DATA: ${JSON.stringify({ categories: data })}`;
}));
tools.set("getFinancialDashboard", def("getFinancialDashboard", "Get ALL financial data at once for a comprehensive dashboard view — spending breakdown, account balances, monthly trends, and budget comparison. Use this when the user asks for a full overview or dashboard. Returns everything needed for a multi-chart dashboard response in one call.", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const { accounts, transactions } = snap;
	const catMap = /* @__PURE__ */ new Map();
	for (const t of transactions) {
		if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
		catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
	}
	const sortedCats = [...catMap.entries()].sort((a, b) => b[1] - a[1]);
	const totalSpent = sortedCats.reduce((s, [_, a]) => s + a, 0);
	const monthlyMap = /* @__PURE__ */ new Map();
	for (const t of transactions) {
		const month = t.date?.slice(0, 7);
		if (!month) continue;
		if (!monthlyMap.has(month)) monthlyMap.set(month, {
			income: 0,
			expense: 0
		});
		const entry = monthlyMap.get(month);
		if (t.amount > 0 && t.category === "salary") entry.income += t.amount;
		else if (t.amount < 0 && t.category !== "transfer" && t.category !== "investment") entry.expense += Math.abs(t.amount);
	}
	const sortedMonths = [...monthlyMap.entries()].sort(([a], [b]) => a.localeCompare(b));
	let budgets = [];
	try {
		const { listBudgets } = await import("./budgets.functions-DdPmTOAE.mjs");
		budgets = await listBudgets();
	} catch {}
	const budgetMap = new Map(budgets.map((b) => [b.category, b.monthly]));
	const budgetData = [.../* @__PURE__ */ new Set([...catMap.keys(), ...budgetMap.keys()])].map((cat) => ({
		category: cat,
		budget: Math.round(budgetMap.get(cat) ?? 0),
		spent: Math.round(catMap.get(cat) ?? 0)
	})).sort((a, b) => b.spent - a.spent);
	const accountData = accounts.map((a) => ({
		name: a.name,
		type: a.type,
		balance: Math.round(a.balance),
		last4: a.last4
	}));
	const totalLiquid = accountData.filter((a) => a.type === "checking" || a.type === "savings").reduce((s, a) => s + a.balance, 0);
	const totalDebt = Math.abs(accountData.filter((a) => a.type === "credit" || a.type === "loan").reduce((s, a) => s + a.balance, 0));
	const data = {
		spending: {
			categories: sortedCats.map(([category, amount]) => ({
				category,
				amount: Math.round(amount)
			})),
			total: Math.round(totalSpent)
		},
		balances: {
			accounts: accountData,
			totalLiquid: Math.round(totalLiquid),
			totalDebt: Math.round(totalDebt)
		},
		trends: { months: sortedMonths.map(([month, v]) => ({
			month,
			income: Math.round(v.income),
			expense: Math.round(v.expense)
		})) },
		budgets: { categories: budgetData }
	};
	return `DATA: ${JSON.stringify(data)}`;
}));
tools.set("getPreferences", def("getPreferences", "Get current user preferences and settings", {}, void 0, async () => {
	const { getPrefs } = await import("./prefs-Tipdh1SP.mjs").then((n) => n.o).then((n) => n.o);
	const p = getPrefs();
	return [
		`**Current Preferences**`,
		`Currency: ${p.currency}`,
		`Theme: ${p.theme}`,
		`Language: ${p.language}`,
		`Push Notifications: ${p.pushNotifications ? "ON" : "OFF"}`,
		`Email Digests: ${p.emailDigests ? "ON" : "OFF"}`,
		`Two-Factor Auth: ${p.twoFactor ? "ON" : "OFF"}`
	].join("\n");
}));
tools.set("createGoal", def("createGoal", "Create a new savings goal", {
	name: {
		type: "string",
		description: "Goal name"
	},
	target: {
		type: "number",
		description: "Target amount in dollars"
	},
	deadline: {
		type: "string",
		description: "Deadline date (YYYY-MM-DD)"
	},
	emoji: {
		type: "string",
		description: "Emoji icon (optional)"
	}
}, [
	"name",
	"target",
	"deadline"
], async (args) => {
	const name = str(args.name, "name", 60);
	const target = num(args.target, "target", 1, 1e7);
	const deadline = str(args.deadline, "deadline", 30);
	try {
		const { createGoal } = await import("./goals.functions-BW7FlAhw.mjs").then((n) => n.i).then((n) => n.i);
		await createGoal({ data: {
			name,
			emoji: args.emoji ?? "🎯",
			target,
			deadline
		} });
		return `✅ Goal created: "${name}" — target ${fmt(target)}, due ${deadline}`;
	} catch (e) {
		return `❌ Failed to create goal: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("updateGoal", def("updateGoal", "Update an existing savings goal's name, target, or saved amount", {
	id: {
		type: "string",
		description: "Goal ID"
	},
	name: {
		type: "string",
		description: "New goal name (optional)"
	},
	target: {
		type: "number",
		description: "New target amount (optional)"
	},
	saved: {
		type: "number",
		description: "New saved amount (optional)"
	},
	deadline: {
		type: "string",
		description: "New deadline (optional)"
	}
}, ["id"], async (args) => {
	try {
		const { updateGoal } = await import("./goals.functions-BW7FlAhw.mjs").then((n) => n.i).then((n) => n.i);
		await updateGoal({ data: args });
		return `✅ Goal updated`;
	} catch (e) {
		return `❌ Failed to update goal: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("contributeToGoal", def("contributeToGoal", "Contribute money to a savings goal, increasing its saved amount", {
	id: {
		type: "string",
		description: "Goal ID"
	},
	amount: {
		type: "number",
		description: "Amount to contribute in dollars"
	}
}, ["id", "amount"], async (args) => {
	const amount = num(args.amount, "amount", .01, MAX_PAYMENT);
	try {
		const { contributeToGoal } = await import("./goals.functions-BW7FlAhw.mjs").then((n) => n.i).then((n) => n.i);
		await contributeToGoal({ data: {
			id: str(args.id, "id"),
			amount
		} });
		return `✅ Contributed ${fmt(amount)} to goal`;
	} catch (e) {
		return `❌ Failed to contribute: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("deleteGoal", def("deleteGoal", "Delete a savings goal", { id: {
	type: "string",
	description: "Goal ID to delete"
} }, ["id"], async (args) => {
	try {
		const { deleteGoal } = await import("./goals.functions-BW7FlAhw.mjs").then((n) => n.i).then((n) => n.i);
		await deleteGoal({ data: { id: args.id } });
		return `✅ Goal deleted`;
	} catch (e) {
		return `❌ Failed to delete goal: ${e?.message ?? "Unknown error"}`;
	}
}));
var CONDITION_PARAM = {
	type: "array",
	description: "Conditions to match. Omit or leave empty to match everything.",
	items: {
		type: "object",
		properties: {
			field: {
				type: "string",
				description: "What to look at",
				enum: [
					"amount",
					"merchant",
					"category",
					"risk",
					"account",
					"dayOfWeek",
					"hour",
					"isSubscription",
					"isIncome"
				]
			},
			op: {
				type: "string",
				description: "How to compare",
				enum: [
					"gt",
					"gte",
					"lt",
					"lte",
					"eq",
					"neq",
					"contains",
					"startsWith",
					"between",
					"isTrue",
					"isFalse"
				]
			},
			value: {
				type: "string",
				description: "Value to compare against; omit for isTrue/isFalse"
			},
			value2: {
				type: "string",
				description: "Upper bound, only for 'between'"
			}
		},
		required: ["field", "op"]
	}
};
var ACTION_PARAM = {
	type: "array",
	description: "What to do when it matches. Call getAutomationCatalog first if unsure which parameters each action needs.",
	items: {
		type: "object",
		properties: {
			type: {
				type: "string",
				description: "Action to run",
				enum: [
					"categorize",
					"tag",
					"alert",
					"flagForReview",
					"requireApproval",
					"block",
					"roundUpToGoal",
					"transferToGoal",
					"transferPercentToGoal",
					"setBudget",
					"adjustBudget",
					"notify"
				]
			},
			params: {
				type: "object",
				description: "Parameters for the action, e.g. { \"goal\": \"Holiday\", \"percent\": 10 }"
			}
		},
		required: ["type"]
	}
};
var LOGIC_PARAM = {
	type: "string",
	description: "Combine conditions with and/or (default and)",
	enum: ["and", "or"]
};
/** Normalises the loose JSON a model produces into engine-shaped values. */
function toConditions(raw) {
	if (!Array.isArray(raw)) return [];
	return raw.map((c) => ({
		field: String(c?.field ?? ""),
		op: String(c?.op ?? ""),
		...c?.value !== void 0 && c?.value !== "" ? { value: c.value } : {},
		...c?.value2 !== void 0 && c?.value2 !== "" ? { value2: c.value2 } : {}
	}));
}
function toActions(raw) {
	if (!Array.isArray(raw)) return [];
	return raw.map((a) => ({
		type: String(a?.type ?? ""),
		params: a?.params && typeof a.params === "object" ? a.params : {}
	}));
}
tools.set("getAutomationCatalog", def("getAutomationCatalog", "List every trigger, condition field, operator and action the automation engine supports, with the parameters each one takes. Call this before building a rule or workflow so the config you send is valid.", {}, void 0, async () => {
	const { FIELDS, OPERATORS, ACTIONS, TRIGGERS } = await import("./schema-cxp4VYf3.mjs");
	return `DATA: ${JSON.stringify({
		triggers: TRIGGERS.map((t) => ({
			type: t.key,
			label: t.label,
			when: t.description,
			params: t.params.map((p) => ({
				key: p.key,
				kind: p.kind,
				required: !!p.required,
				default: p.default
			}))
		})),
		conditionFields: FIELDS.map((f) => ({
			field: f.key,
			label: f.label,
			kind: f.kind,
			operators: f.operators,
			hint: f.hint
		})),
		operators: Object.entries(OPERATORS).map(([key, o]) => ({
			op: key,
			label: o.label,
			values: o.arity
		})),
		actions: ACTIONS.map((a) => ({
			type: a.key,
			label: a.label,
			does: a.description,
			params: a.params.map((p) => ({
				key: p.key,
				kind: p.kind,
				required: !!p.required,
				min: p.min,
				max: p.max,
				default: p.default
			}))
		}))
	})}`;
}));
tools.set("previewRule", def("previewRule", "Dry-run a rule against the user's real transactions WITHOUT saving it — returns how many match, the total money involved, sample transactions and the effects. Always preview before createRule so you can tell the user what it will catch.", {
	conditions: CONDITION_PARAM,
	logic: LOGIC_PARAM,
	actions: ACTION_PARAM
}, ["conditions", "actions"], async (args) => {
	const config = {
		conditions: toConditions(args.conditions),
		logic: args.logic ?? "and",
		actions: toActions(args.actions)
	};
	const { validateConfig } = await import("./schema-cxp4VYf3.mjs");
	const errors = validateConfig(config);
	if (errors.length) return `❌ That rule isn't valid: ${errors.join("; ")}`;
	try {
		const { previewRule } = await import("./workflows.functions-arsWkewn.mjs").then((n) => n.d).then((n) => n.d);
		const result = await previewRule({ data: { config } });
		return `DATA: ${JSON.stringify(result)}`;
	} catch (e) {
		return `❌ Preview failed: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("createRule", def("createRule", "Create a rule that runs on every transaction. Build it from structured conditions and actions — call getAutomationCatalog for the vocabulary and previewRule to check what it catches first.", {
	conditions: CONDITION_PARAM,
	logic: LOGIC_PARAM,
	actions: ACTION_PARAM
}, ["conditions", "actions"], async (args) => {
	const config = {
		conditions: toConditions(args.conditions),
		logic: args.logic ?? "and",
		actions: toActions(args.actions)
	};
	const { validateConfig, describeRule } = await import("./schema-cxp4VYf3.mjs");
	const errors = validateConfig(config);
	if (errors.length) return `❌ That rule isn't valid: ${errors.join("; ")}`;
	const { when, then } = describeRule(config);
	try {
		const { createRule } = await import("./workflows.functions-arsWkewn.mjs").then((n) => n.d).then((n) => n.d);
		await createRule({ data: {
			when,
			then,
			config
		} });
		return `✅ Rule created and live: IF ${when} THEN ${then}`;
	} catch (e) {
		return `❌ Failed to create rule: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("toggleRule", def("toggleRule", "Enable or disable a rule", {
	id: {
		type: "string",
		description: "Rule ID"
	},
	enabled: {
		type: "boolean",
		description: "Whether the rule should be enabled"
	}
}, ["id", "enabled"], async (args) => {
	try {
		const { toggleRule } = await import("./workflows.functions-arsWkewn.mjs").then((n) => n.d).then((n) => n.d);
		await toggleRule({ data: {
			id: args.id,
			enabled: args.enabled
		} });
		return `✅ Rule ${args.enabled ? "enabled" : "disabled"}`;
	} catch (e) {
		return `❌ Failed to toggle rule: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("deleteRule", def("deleteRule", "Delete a rule permanently", { id: {
	type: "string",
	description: "Rule ID to delete"
} }, ["id"], async (args) => {
	try {
		const { deleteRule } = await import("./workflows.functions-arsWkewn.mjs").then((n) => n.d).then((n) => n.d);
		await deleteRule({ data: { id: args.id } });
		return `✅ Rule deleted`;
	} catch (e) {
		return `❌ Failed to delete rule: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("createWorkflow", def("createWorkflow", "Create an automation workflow: a trigger that fires it, optional conditions that narrow it, and actions it performs. Call getAutomationCatalog for the available triggers and actions first.", {
	name: {
		type: "string",
		description: "Workflow name"
	},
	trigger: {
		type: "object",
		description: "What fires it, e.g. { \"type\": \"incomeReceived\" } or { \"type\": \"transactionOver\", \"params\": { \"amount\": 200 } }",
		properties: {
			type: {
				type: "string",
				description: "Trigger type",
				enum: [
					"everyTransaction",
					"transactionOver",
					"categorySpendOver",
					"budgetExceeded",
					"lowBalance",
					"riskOver",
					"incomeReceived",
					"monthlyOn",
					"weeklyOn",
					"manual"
				]
			},
			params: {
				type: "object",
				description: "Trigger parameters"
			}
		},
		required: ["type"]
	},
	conditions: CONDITION_PARAM,
	logic: LOGIC_PARAM,
	actions: ACTION_PARAM
}, [
	"name",
	"trigger",
	"actions"
], async (args) => {
	const name = str(args.name, "name", 60);
	const rawTrigger = args.trigger ?? {};
	const config = {
		trigger: {
			type: String(rawTrigger?.type ?? "manual"),
			params: rawTrigger?.params && typeof rawTrigger.params === "object" ? rawTrigger.params : {}
		},
		conditions: toConditions(args.conditions),
		logic: args.logic ?? "and",
		actions: toActions(args.actions)
	};
	const { validateConfig, describeWorkflow } = await import("./schema-cxp4VYf3.mjs");
	const errors = validateConfig(config);
	if (errors.length) return `❌ That workflow isn't valid: ${errors.join("; ")}`;
	const described = describeWorkflow(config);
	try {
		const { createWorkflow } = await import("./workflows.functions-arsWkewn.mjs").then((n) => n.d).then((n) => n.d);
		await createWorkflow({ data: {
			name,
			trigger: described.trigger,
			action: described.action,
			config
		} });
		return `✅ Workflow "${name}" created and armed — fires when ${described.trigger}, then will ${described.action}`;
	} catch (e) {
		return `❌ Failed to create workflow: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("toggleWorkflow", def("toggleWorkflow", "Enable or disable a workflow", {
	id: {
		type: "string",
		description: "Workflow ID"
	},
	enabled: {
		type: "boolean",
		description: "Whether the workflow should be enabled"
	}
}, ["id", "enabled"], async (args) => {
	try {
		const { toggleWorkflow } = await import("./workflows.functions-arsWkewn.mjs").then((n) => n.d).then((n) => n.d);
		await toggleWorkflow({ data: {
			id: args.id,
			enabled: args.enabled
		} });
		return `✅ Workflow ${args.enabled ? "enabled" : "disabled"}`;
	} catch (e) {
		return `❌ Failed to toggle workflow: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("runWorkflow", def("runWorkflow", "Run a workflow now against live data. Use dryRun first to show the user what it would do — a dry run writes nothing.", {
	id: {
		type: "string",
		description: "Workflow ID to run"
	},
	dryRun: {
		type: "boolean",
		description: "Preview only, change nothing (default false)"
	}
}, ["id"], async (args) => {
	try {
		const { runWorkflow } = await import("./workflows.functions-arsWkewn.mjs").then((n) => n.d).then((n) => n.d);
		const r = await runWorkflow({ data: {
			id: str(args.id, "id"),
			dryRun: !!args.dryRun
		} });
		if (!r.fired) return `The workflow did not fire — ${r.reason}. Nothing was changed.`;
		return `${r.dryRun ? `Dry run (nothing was changed)` : `Ran`}: ${r.reason}. Matched ${r.matched} transaction(s).\n\nDATA: ${JSON.stringify(r)}`;
	} catch (e) {
		return `❌ Failed to run workflow: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("deleteWorkflow", def("deleteWorkflow", "Delete a workflow permanently", { id: {
	type: "string",
	description: "Workflow ID to delete"
} }, ["id"], async (args) => {
	try {
		const { deleteWorkflow } = await import("./workflows.functions-arsWkewn.mjs").then((n) => n.d).then((n) => n.d);
		await deleteWorkflow({ data: { id: args.id } });
		return `✅ Workflow deleted`;
	} catch (e) {
		return `❌ Failed to delete workflow: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("makePayment", def("makePayment", "Create and process a payment to a recipient", {
	recipient: {
		type: "string",
		description: "Recipient name"
	},
	amount: {
		type: "number",
		description: "Payment amount in dollars"
	},
	reference: {
		type: "string",
		description: "Optional payment reference/memo"
	},
	frequency: {
		type: "string",
		description: "Payment frequency (One-time, Daily, Weekly, Monthly, Quarterly, Yearly)",
		enum: [
			"One-time",
			"Daily",
			"Weekly",
			"Monthly",
			"Quarterly",
			"Yearly"
		]
	}
}, ["recipient", "amount"], async (args) => {
	const recipient = str(args.recipient, "recipient", 80);
	const amount = num(args.amount, "amount", .01, MAX_PAYMENT);
	try {
		const { createPayment } = await import("./payments.functions-aV3CfPVN.mjs").then((n) => n.i).then((n) => n.i);
		await createPayment({ data: {
			recipient,
			amount,
			reference: String(args.reference ?? "").slice(0, 140),
			frequency: args.frequency ?? "One-time"
		} });
		return `✅ Payment created: ${fmt(amount)} to ${recipient}`;
	} catch (e) {
		return `❌ Failed to create payment: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("updatePreferences", def("updatePreferences", "Update user preferences and settings (theme, notifications, currency, etc.)", {
	theme: {
		type: "string",
		description: "Theme (light, dark, system)",
		enum: [
			"light",
			"dark",
			"system"
		]
	},
	currency: {
		type: "string",
		description: "Currency (USD, EUR, GBP, INR)",
		enum: [
			"USD",
			"EUR",
			"GBP",
			"INR"
		]
	},
	pushNotifications: {
		type: "boolean",
		description: "Enable push notifications"
	},
	emailDigests: {
		type: "boolean",
		description: "Enable email digests"
	}
}, void 0, async (args) => {
	try {
		const { setPref } = await import("./prefs-Tipdh1SP.mjs").then((n) => n.o).then((n) => n.o);
		for (const [key, value] of Object.entries(args)) setPref(key, value);
		return `✅ Preferences updated`;
	} catch (e) {
		return `❌ Failed to update preferences: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("dismissNotification", def("dismissNotification", "Dismiss or mark a notification as read", { id: {
	type: "string",
	description: "Notification ID to dismiss"
} }, ["id"], async (args) => {
	try {
		const { setPref } = await import("./prefs-Tipdh1SP.mjs").then((n) => n.o).then((n) => n.o);
		const { getPrefs } = await import("./prefs-Tipdh1SP.mjs").then((n) => n.o).then((n) => n.o);
		const dismissed = new Set(getPrefs().dismissedNotifications);
		dismissed.add(args.id);
		setPref("dismissedNotifications", [...dismissed]);
		return `✅ Notification dismissed`;
	} catch (e) {
		return `❌ Failed to dismiss notification: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("setBudget", def("setBudget", "Create a budget for a category, or change an existing one's monthly limit. Use this when the user asks to set, raise, lower, or add a budget.", {
	category: {
		type: "string",
		description: "Spending category (groceries, dining, fuel, shopping, ...)"
	},
	monthly: {
		type: "number",
		description: "Monthly limit in dollars"
	},
	icon: {
		type: "string",
		description: "Emoji icon (optional)"
	}
}, ["category", "monthly"], async (args) => {
	const category = str(args.category, "category", 40);
	const monthly = num(args.monthly, "monthly", 0, 1e6);
	try {
		const { upsertBudget } = await import("./budgets.functions-DdPmTOAE.mjs");
		await upsertBudget({ data: {
			category,
			monthly,
			icon: args.icon ?? void 0
		} });
		return `✅ Budget set: ${category} — ${fmt(monthly)}/month`;
	} catch (e) {
		return `❌ Failed to set budget: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("deleteBudget", def("deleteBudget", "Remove the budget for a category", { category: {
	type: "string",
	description: "Category whose budget should be removed"
} }, ["category"], async (args) => {
	const category = str(args.category, "category", 40);
	try {
		const { deleteBudget } = await import("./budgets.functions-DdPmTOAE.mjs");
		await deleteBudget({ data: { category } });
		return `✅ Budget removed for ${category}`;
	} catch (e) {
		return `❌ Failed to remove budget: ${e?.message ?? "Unknown error"}`;
	}
}));
tools.set("predictSpending", def("predictSpending", "Forecast future spending with the ML predictor (Holt-Winters + regression + seasonality). Returns per-category predictions with confidence, trend direction, volatility and a dated forecast series with upper/lower bounds. Use this for any 'will I', 'predict', 'forecast', 'next month' question — it is far more accurate than extrapolating the numbers yourself.", { days: {
	type: "number",
	description: "How many days ahead to forecast (default 30, max 180)"
} }, void 0, async (args) => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const days = Math.round(num(args.days ?? 30, "days", 1, 180));
	const { predictCategorySpending, predictNextValue, buildMonthlyTimeSeries, detectRecurringTransactions } = await import("./predictor-REUIL8OD.mjs");
	const txs = snap.transactions.map((t) => ({
		amount: t.amount,
		merchant: t.merchant,
		description: t.category,
		date: t.date
	}));
	if (txs.length < 2) return "Not enough transaction history to forecast. Sync more data first.";
	const cats = predictCategorySpending(txs);
	const spendSeries = buildMonthlyTimeSeries(txs.map((t) => ({
		amount: t.amount,
		date: t.date
	})), 12).map((m) => m.expense).filter((v) => v > 0);
	const overall = predictNextValue(spendSeries.length >= 2 ? spendSeries : [0, 0], Math.ceil(days / 30) || 1);
	const recurring = detectRecurringTransactions(txs.map((t) => ({
		merchant: t.merchant,
		amount: t.amount,
		date: t.date
	}))).filter((m) => m.isRecurring).slice(0, 8);
	const data = {
		horizonDays: days,
		overall: {
			nextMonthPredicted: Math.round(overall.nextValue),
			trend: overall.trend,
			confidence: Math.round(overall.confidence * 100),
			volatility: Math.round(overall.volatility * 100),
			regime: overall.regime,
			anomalyRisk: Math.round(overall.anomalyProbability * 100),
			series: overall.forecast.map((f) => ({
				date: f.date,
				predicted: Math.round(f.predicted ?? 0),
				upper: Math.round(f.upperBound ?? 0),
				lower: Math.round(f.lowerBound ?? 0)
			}))
		},
		byCategory: cats.categoryInsights.slice(0, 10).map((c) => ({
			category: c.category,
			current: Math.round(c.current),
			predicted: Math.round(c.predicted),
			changePct: Math.round(c.change),
			trend: c.trend,
			anomalous: c.isAnomalous
		})),
		totalPredicted: Math.round(cats.totalPredicted),
		topCategory: cats.topCategory,
		watchList: cats.anomalousCategories,
		committedRecurring: recurring.map((m) => ({
			merchant: m.merchant,
			avgAmount: Math.round(m.avgAmount),
			perMonth: Math.round(m.frequency * 10) / 10,
			confidence: Math.round(m.confidence * 100)
		}))
	};
	return `DATA: ${JSON.stringify(data)}\n\nMETHOD: blended exponential smoothing, linear regression, Holt-Winters and last-value, with 95% bounds widened by observed volatility. Confidence ${data.overall.confidence}% reflects fit quality (r²) and volatility — cite it and explain the drivers when you answer.`;
}));
tools.set("getRecommendations", def("getRecommendations", "Get ranked, personalised money recommendations computed from live data — each has an estimated dollar impact and the evidence behind it. Use for 'what should I do', 'how do I improve', 'advice', 'optimize', 'plan' questions so the advice is grounded in the user's real numbers instead of generic tips.", {}, void 0, async () => {
	const snap = await loadSnapshot();
	if (!snap.ok) return `Error: ${snap.error}`;
	const { accounts, transactions } = snap;
	const liquidity = accounts.filter((a) => a.type === "checking" || a.type === "savings").reduce((s, a) => s + a.balance, 0);
	const debt = Math.abs(accounts.filter((a) => a.type === "credit" || a.type === "loan").reduce((s, a) => s + a.balance, 0));
	const catMap = /* @__PURE__ */ new Map();
	for (const t of transactions) {
		if (t.amount >= 0 || t.category === "transfer" || t.category === "investment") continue;
		catMap.set(t.category, (catMap.get(t.category) ?? 0) + Math.abs(t.amount));
	}
	const spend = [...catMap.entries()].sort((a, b) => b[1] - a[1]);
	const totalSpend = spend.reduce((s, [, v]) => s + v, 0);
	const income = transactions.filter((t) => t.category === "salary").reduce((s, t) => s + Math.abs(t.amount), 0);
	const subs = /* @__PURE__ */ new Map();
	for (const t of transactions) if (t.isSubscription) subs.set(t.merchant, Math.abs(t.amount));
	const subTotal = [...subs.values()].reduce((s, v) => s + v, 0);
	const recs = [];
	if (subs.size > 0) recs.push({
		title: `Audit ${subs.size} recurring subscription${subs.size !== 1 ? "s" : ""}`,
		why: `${[...subs.keys()].slice(0, 4).join(", ")} recur every month and total ${fmt(subTotal)}. Cancelling the unused half is the fastest cut available to you.`,
		impact: Math.round(subTotal * .5 * 12),
		effort: "low",
		action: "Review recurring merchants and cancel what you no longer use"
	});
	if (spend[0] && totalSpend > 0 && spend[0][1] / totalSpend > .3) recs.push({
		title: `Cap ${spend[0][0]} spending`,
		why: `${spend[0][0]} is ${Math.round(spend[0][1] / totalSpend * 100)}% of everything you spend (${fmt(spend[0][1])}). A single category that dominates is where a 10% cut is worth the most.`,
		impact: Math.round(spend[0][1] * .1 * 12),
		effort: "medium",
		action: `Set a budget for ${spend[0][0]} at 10% below current spend`
	});
	const monthlyBurn = totalSpend / Math.max(1, transactions.length) * 30;
	const runwayMonths = monthlyBurn > 0 ? liquidity / monthlyBurn : 0;
	if (runwayMonths < 3) recs.push({
		title: "Build the emergency fund to 3 months",
		why: `Liquid cash of ${fmt(liquidity)} covers about ${runwayMonths.toFixed(1)} months at your current burn of ${fmt(monthlyBurn)}/mo. Below three months, one surprise becomes debt.`,
		impact: Math.round(monthlyBurn * 3 - liquidity),
		effort: "high",
		action: "Automate a transfer to savings on payday"
	});
	if (debt > 0 && income > 0 && debt > income * .4) recs.push({
		title: "Attack high-interest debt first",
		why: `Debt of ${fmt(debt)} is large relative to income. Interest on it almost certainly outruns any savings rate you can earn, so every spare dollar returns more here.`,
		impact: Math.round(debt * .18),
		effort: "medium",
		action: "Route surplus cash to the highest-rate balance"
	});
	const flagged = transactions.filter((t) => (t.risk ?? 0) >= 60);
	if (flagged.length > 0) recs.push({
		title: `Review ${flagged.length} flagged transaction${flagged.length !== 1 ? "s" : ""}`,
		why: `${flagged.slice(0, 3).map((t) => `${t.merchant} (${t.risk}% risk)`).join(", ")} deviate from your normal pattern. Unreviewed fraud compounds.`,
		impact: Math.round(flagged.reduce((s, t) => s + Math.abs(t.amount), 0)),
		effort: "low",
		action: "Open the Fraud page and confirm or dispute each alert"
	});
	recs.sort((a, b) => b.impact - a.impact);
	if (recs.length === 0) return "No issues found — spending, debt and runway all look healthy.\n\nDATA: " + JSON.stringify({ recommendations: [] });
	return `DATA: ${JSON.stringify({
		recommendations: recs,
		totalAnnualImpact: recs.reduce((s, r) => s + r.impact, 0)
	})}`;
}));
tools.set("remember", def("remember", "Save a durable fact about the user so it survives into future conversations — their goals, deadlines, constraints, preferences, family situation, risk appetite. Call this whenever the user states something personal and lasting ('I get paid on the 15th', 'I'm saving for a house in 2027', 'never suggest credit cards'). Do not store transaction data — that is already live.", { fact: {
	type: "string",
	description: "One short fact, written in the third person"
} }, ["fact"], async (args) => {
	const { rememberFact } = await import("./memory-CvY2skES.mjs").then((n) => n.r);
	const fact = str(args.fact, "fact", 240);
	return `🧠 Remembered: "${fact}" (${rememberFact(fact).length} facts stored)`;
}));
tools.set("forget", def("forget", "Delete stored facts. Pass `match` to drop facts containing that text, or omit it to clear all memory.", { match: {
	type: "string",
	description: "Text to match; omit to clear everything"
} }, void 0, async (args) => {
	const { forgetFacts } = await import("./memory-CvY2skES.mjs").then((n) => n.r);
	return `🧠 Forgot ${forgetFacts(args.match ? String(args.match) : void 0)} fact(s)`;
}));
tools.set("getMemory", def("getMemory", "List everything currently remembered about the user", {}, void 0, async () => {
	const { loadFacts } = await import("./memory-CvY2skES.mjs").then((n) => n.r);
	const facts = loadFacts();
	if (facts.length === 0) return "Nothing stored in long-term memory yet.";
	return `Long-term memory (${facts.length}):\n${listify(facts.map((f) => `${f.text} — saved ${new Date(f.at).toLocaleDateString()}`))}`;
}));
var ROUTES$1 = {
	dashboard: "/dashboard",
	accounts: "/accounts",
	transactions: "/transactions",
	spending: "/spending",
	budget: "/budget",
	goals: "/goals",
	insights: "/insights",
	recommendations: "/recommendations",
	fraud: "/fraud",
	cashflow: "/cashflow",
	payments: "/payments",
	reports: "/reports",
	rules: "/rules",
	workflows: "/smart-workflows",
	notifications: "/notifications",
	settings: "/settings",
	health: "/health",
	income: "/income",
	balances: "/balances",
	categories: "/categories",
	search: "/search",
	profile: "/profile",
	automation: "/automation"
};
var navigateHandler = null;
/** Registered by the chat UI so navigation stays inside the router. */
function setNavigationHandler(fn) {
	navigateHandler = fn;
}
tools.set("navigate", def("navigate", "Open a page of the app for the user. Use it when a page shows the answer better than chat can, or when the user asks to go somewhere.", { page: {
	type: "string",
	description: "Page to open",
	enum: Object.keys(ROUTES$1)
} }, ["page"], async (args) => {
	const key = str(args.page, "page", 40).toLowerCase();
	const path = ROUTES$1[key];
	if (!path) return `❌ Unknown page "${key}". Available: ${Object.keys(ROUTES$1).join(", ")}`;
	if (!navigateHandler) return `The ${key} page is at ${path}.`;
	navigateHandler(path);
	return `✅ Opened the ${key} page`;
}));
function getAllTools() {
	return [...tools.values()].map((t) => t.definition);
}
/**
* Tools that move money, delete data or change settings. The UI asks the user
* before any of these run — the model proposes, the person approves.
*/
var NEEDS_CONFIRMATION = /* @__PURE__ */ new Set([
	"makePayment",
	"contributeToGoal",
	"deleteGoal",
	"deleteRule",
	"deleteWorkflow",
	"deleteBudget",
	"createRule",
	"createWorkflow",
	"runWorkflow",
	"toggleRule",
	"toggleWorkflow",
	"setBudget",
	"updatePreferences",
	"forget"
]);
/** Human-readable summary of what a call will do, shown in the approval prompt. */
function describeCall(name, args) {
	switch (name) {
		case "makePayment": return `Send ${fmt(Number(args.amount) || 0)} to ${args.recipient}${args.frequency && args.frequency !== "One-time" ? ` (${String(args.frequency).toLowerCase()})` : ""}.`;
		case "contributeToGoal": return `Move ${fmt(Number(args.amount) || 0)} into a savings goal.`;
		case "setBudget": return `Set the ${args.category} budget to ${fmt(Number(args.monthly) || 0)}/month.`;
		case "deleteBudget": return `Remove the ${args.category} budget.`;
		case "updatePreferences": return `Change settings: ${Object.entries(args).map(([k, v]) => `${k} → ${v}`).join(", ")}.`;
		case "forget": return args.match ? `Forget stored facts matching "${args.match}".` : `Erase all long-term memory.`;
		case "createRule": return `Create rule: IF ${args.when} THEN ${args.then}.`;
		case "createWorkflow": return `Create workflow "${args.name}": ${args.trigger} → ${args.action}.`;
		case "runWorkflow": return `Run a workflow now.`;
		default: return `Perform: ${name.replace(/([A-Z])/g, " $1").toLowerCase().trim()}.`;
	}
}
/** Tools whose names start with a mutating verb must not read a stale snapshot next. */
var MUTATING = /^(create|update|delete|toggle|run|make|contribute|dismiss|set|remember|forget)/;
async function executeTool(name, args, confirm) {
	const entry = tools.get(name);
	if (!entry) return `Error: Unknown tool "${name}"`;
	if (NEEDS_CONFIRMATION.has(name)) {
		if (!confirm) return `Blocked: "${name}" changes your data and needs approval, which isn't available here. Ask again in the chat.`;
		if (!await confirm(name, args)) return `🚫 Cancelled by the user — nothing was changed. Ask what they'd prefer instead.`;
	}
	try {
		const result = await entry.handler(args);
		if (MUTATING.test(name)) invalidateSnapshot();
		return result;
	} catch (e) {
		return `Error executing "${name}": ${e?.message ?? "Unknown error"}`;
	}
}
/**
* Runs several tool calls at once. The agent often asks for accounts, spending and
* goals in the same round; sequentially that was the sum of their latencies.
* Mutations are kept in order so their cache invalidation isn't raced.
*/
async function executeTools(calls, confirm) {
	const reads = calls.filter((c) => !MUTATING.test(c.name));
	const writes = calls.filter((c) => MUTATING.test(c.name));
	const readResults = await Promise.all(reads.map(async (c) => ({
		id: c.id,
		name: c.name,
		result: await executeTool(c.name, c.args, confirm)
	})));
	const writeResults = [];
	for (const c of writes) writeResults.push({
		id: c.id,
		name: c.name,
		result: await executeTool(c.name, c.args, confirm)
	});
	const byId = new Map([...readResults, ...writeResults].map((r) => [r.id, r]));
	return calls.map((c) => byId.get(c.id));
}
/** Spoken numbers the recogniser sometimes returns as words. */
var WORD_NUMBERS = {
	zero: 0,
	one: 1,
	two: 2,
	three: 3,
	four: 4,
	five: 5,
	six: 6,
	seven: 7,
	eight: 8,
	nine: 9,
	ten: 10,
	twenty: 20,
	thirty: 30,
	forty: 40,
	fifty: 50,
	hundred: 100,
	thousand: 1e3
};
/** Pulls an amount out of "five hundred pounds", "£1,200", "1200". */
function parseAmount(text) {
	const digits = text.match(/(?:[£$€₹]\s*)?(\d[\d,]*(?:\.\d+)?)\s*(k|thousand)?/i);
	if (digits) {
		let value = Number.parseFloat(digits[1].replace(/,/g, ""));
		if (digits[2]) value *= 1e3;
		if (Number.isFinite(value)) return value;
	}
	const words = text.toLowerCase().match(/\b(\w+)\s+(hundred|thousand)\b/);
	if (words && WORD_NUMBERS[words[1]] !== void 0) return WORD_NUMBERS[words[1]] * WORD_NUMBERS[words[2]];
	for (const [word, value] of Object.entries(WORD_NUMBERS)) if (new RegExp(`\\b${word}\\b`, "i").test(text)) return value;
	return null;
}
var ROUTES = [
	[
		/\b(income (vs|versus) expense|income and expense)\b/,
		"/income",
		"Opening income versus expense"
	],
	[
		/\b(cash ?flow|forecast)\b/,
		"/cashflow",
		"Opening cash flow"
	],
	[
		/\b(financial health|health score|my health)\b/,
		"/health",
		"Opening financial health"
	],
	[
		/\b(spending analysis|spending|where.*money go)\b/,
		"/spending",
		"Opening spending analysis"
	],
	[
		/\b(fraud|security|suspicious|anomal)\w*\b/,
		"/fraud",
		"Opening fraud detection"
	],
	[
		/\b(transaction|history|statement)s?\b/,
		"/transactions",
		"Opening your transaction history"
	],
	[
		/\b(categor)\w*\b/,
		"/categories",
		"Opening categories"
	],
	[
		/\b(balance)s?\b/,
		"/balances",
		"Opening balances"
	],
	[
		/\b(account)s?\b/,
		"/accounts",
		"Opening your accounts"
	],
	[
		/\b(budget)\w*\b/,
		"/budget",
		"Opening the budget planner"
	],
	[
		/\b(goal|saving)s?\b/,
		"/goals",
		"Opening savings goals"
	],
	[
		/\b(automation|workflow)s?\b/,
		"/automation",
		"Opening automation"
	],
	[
		/\brules?\b/,
		"/rules",
		"Opening rules"
	],
	[
		/\b(payment|transfer|pay)\w*\b/,
		"/payments",
		"Opening payments"
	],
	[
		/\b(notification|alert)s?\b/,
		"/notifications",
		"Opening notifications"
	],
	[
		/\b(report|export|download)s?\b/,
		"/reports",
		"Opening reports"
	],
	[
		/\b(recommendation|advice|coach)\w*\b/,
		"/recommendations",
		"Opening recommendations"
	],
	[
		/\b(insight)s?\b/,
		"/insights",
		"Opening insights"
	],
	[
		/\b(setting|preference)s?\b/,
		"/settings",
		"Opening settings"
	],
	[
		/\b(profile|my details)\b/,
		"/profile",
		"Opening your profile"
	],
	[
		/\b(dashboard|home|overview|summary)\b/,
		"/dashboard",
		"Opening your dashboard"
	],
	[
		/\b(search)\b/,
		"/search",
		"Opening search"
	],
	[
		/\b(assistant|chat)\b/,
		"/assistant",
		"Opening the assistant"
	]
];
var CATEGORIES = [
	"groceries",
	"dining",
	"fuel",
	"shopping",
	"entertainment",
	"utilities",
	"rent",
	"salary",
	"transfer",
	"subscription",
	"health",
	"travel",
	"education",
	"investment"
];
/**
* Matches a spoken sentence to an action. Returns `{ kind: "none" }` when the
* caller should hand the text to the AI agent instead.
*/
function matchVoiceCommand(raw) {
	const text = raw.trim().toLowerCase().replace(/[.,!?]+$/, "");
	if (!text) return { kind: "none" };
	if (/^(stop|quiet|silence|shut up|be quiet|cancel)$/.test(text)) return {
		kind: "control",
		control: "stop",
		say: ""
	};
	if (/\b(stop (talking|speaking)|mute yourself|don'?t speak)\b/.test(text)) return {
		kind: "control",
		control: "mute",
		say: "Voice replies off."
	};
	if (/\b(speak to me|start (talking|speaking)|unmute|read.*aloud from now)\b/.test(text)) return {
		kind: "control",
		control: "unmute",
		say: "Voice replies on."
	};
	if (/\b(what can you do|help me|voice commands|what can i say)\b/.test(text)) return {
		kind: "control",
		control: "help",
		say: ""
	};
	const darkMode = /\b(dark mode|night mode|go dark)\b/.test(text);
	const lightMode = /\b(light mode|day mode|go light)\b/.test(text);
	if (darkMode || lightMode) return {
		kind: "tool",
		tool: "updatePreferences",
		args: { theme: darkMode ? "dark" : "light" },
		say: darkMode ? "Switching to dark mode." : "Switching to light mode."
	};
	const currency = text.match(/\b(?:currency|switch|change).*\b(usd|dollars?|eur|euros?|gbp|pounds?|inr|rupees?)\b/);
	if (currency) {
		const code = {
			usd: "USD",
			dollar: "USD",
			dollars: "USD",
			eur: "EUR",
			euro: "EUR",
			euros: "EUR",
			gbp: "GBP",
			pound: "GBP",
			pounds: "GBP",
			inr: "INR",
			rupee: "INR",
			rupees: "INR"
		}[currency[1]] ?? "GBP";
		return {
			kind: "tool",
			tool: "updatePreferences",
			args: { currency: code },
			say: `Switching to ${code}.`
		};
	}
	const goal = text.match(/\b(?:create|add|make|new|start)\b.*\bgoal\b(?:\s+(?:called|named|for)\s+)?(.*)/);
	if (goal) {
		const rest = goal[1] ?? "";
		const amount = parseAmount(rest);
		const name = rest.replace(/[£$€₹]?\s*\d[\d,]*(\.\d+)?\s*(k|thousand|pounds?|dollars?|euros?|rupees?)?/gi, "").replace(/\b(of|for|worth|target|by|with)\b/g, "").trim().replace(/\s+/g, " ");
		if (name && amount) {
			const pretty = name.replace(/\b\w/g, (c) => c.toUpperCase());
			return {
				kind: "tool",
				tool: "createGoal",
				args: {
					name: pretty,
					target: amount,
					emoji: "🎯"
				},
				say: `Creating a goal called ${pretty} with a target of ${amount}.`
			};
		}
		return {
			kind: "navigate",
			to: "/goals",
			say: "Opening savings goals so you can set the details."
		};
	}
	if (/\bspen[dt]\b|\bspending\b|\boutgoings?\b/.test(text)) {
		const category = CATEGORIES.find((c) => text.includes(c));
		if (category || /\bhow much\b|\bwhat did i\b|\btotal\b/.test(text)) return {
			kind: "tool",
			tool: category ? "getTransactions" : "getSpendByCategory",
			args: category ? {
				category,
				limit: 50
			} : {},
			say: ""
		};
	}
	if (/\b(net worth|total balance|my balance|how much (money )?(do i |have i )?(have|got))\b/.test(text)) return {
		kind: "tool",
		tool: "getAnalytics",
		args: {},
		say: ""
	};
	if (/\b(fraud alert|any fraud|suspicious|flagged)\b/.test(text) && /\b(any|show|read|what|list|check)\b/.test(text)) return {
		kind: "tool",
		tool: "getFraudAlerts",
		args: {},
		say: ""
	};
	if (/\b(subscription)s?\b/.test(text) && /\b(list|show|what|read|my)\b/.test(text)) return {
		kind: "tool",
		tool: "getTransactions",
		args: {
			category: "subscription",
			limit: 30
		},
		say: ""
	};
	if (/\b(read|what are|list|show)\b.*\b(goal)s?\b/.test(text)) return {
		kind: "tool",
		tool: "getGoals",
		args: {},
		say: ""
	};
	if (/\b(unread|notification)s?\b/.test(text) && /\b(any|read|show|what|list)\b/.test(text)) return {
		kind: "tool",
		tool: "getNotifications",
		args: {},
		say: ""
	};
	if (/\b(forecast|next month|predict)\b/.test(text)) return {
		kind: "tool",
		tool: "getCashflowForecast",
		args: {},
		say: ""
	};
	if (/\b(open|show|go to|take me|navigate|switch to|view|see|display|bring up)\b/.test(text)) {
		for (const [pattern, to, say] of ROUTES) if (pattern.test(text)) return {
			kind: "navigate",
			to,
			say
		};
	}
	return { kind: "none" };
}
var VOICE_HELP = [
	"Open my transactions",
	"Show fraud alerts",
	"What's my net worth?",
	"How much did I spend on groceries?",
	"Create a goal called Holiday for 2000",
	"Read my goals",
	"Switch to dark mode",
	"Change currency to euros",
	"Stop"
];
/** Runs a matched tool action and returns the spoken/printed result. */
async function runVoiceTool(action) {
	return await executeTool(action.tool, action.args);
}
function useVoice({ onFallback, onInterim, onHandled } = {}) {
	const navigate = useNavigate();
	const prefs = usePrefs();
	const [listening, setListening] = (0, import_react.useState)(false);
	const [speaking, setSpeaking] = (0, import_react.useState)(false);
	const [interim, setInterim] = (0, import_react.useState)("");
	const [lastTranscript, setLastTranscript] = (0, import_react.useState)("");
	const recognizerRef = (0, import_react.useRef)(null);
	const fallbackRef = (0, import_react.useRef)(onFallback);
	const interimRef = (0, import_react.useRef)(onInterim);
	const handledRef = (0, import_react.useRef)(onHandled);
	const autoSpeakRef = (0, import_react.useRef)(prefs.voiceAutoSpeak);
	const langRef = (0, import_react.useRef)(prefs.voiceLang);
	fallbackRef.current = onFallback;
	interimRef.current = onInterim;
	handledRef.current = onHandled;
	autoSpeakRef.current = prefs.voiceAutoSpeak;
	langRef.current = prefs.voiceLang;
	const supported = isSpeechSupported();
	const canSpeak = isSynthesisSupported();
	const say = (0, import_react.useCallback)(async (text) => {
		if (!text || !isSynthesisSupported()) return;
		setSpeaking(true);
		try {
			await speak(text, langRef.current);
		} finally {
			setSpeaking(false);
		}
	}, []);
	const silence = (0, import_react.useCallback)(() => {
		stopSpeaking();
		setSpeaking(false);
	}, []);
	/** Runs one utterance: local command first, agent second. */
	const handleTranscript = (0, import_react.useCallback)(async (transcript) => {
		setLastTranscript(transcript);
		setInterim("");
		const action = matchVoiceCommand(transcript);
		const done = (spoken) => {
			handledRef.current?.(transcript, spoken);
			return {
				handled: true,
				spoken,
				transcript
			};
		};
		switch (action.kind) {
			case "control": {
				if (action.control === "stop") {
					silence();
					return done("");
				}
				if (action.control === "mute") {
					setPref("voiceAutoSpeak", false);
					toast.info("Voice replies off");
					return done(action.say);
				}
				if (action.control === "unmute") {
					setPref("voiceAutoSpeak", true);
					await say(action.say);
					return done(action.say);
				}
				const help = `Here are some things you can say: ${VOICE_HELP.slice(0, 5).join(". ")}.`;
				if (autoSpeakRef.current) await say(help);
				return done(help);
			}
			case "navigate":
				navigate({ to: action.to });
				toast.success(action.say, { description: `“${transcript}”` });
				if (autoSpeakRef.current) await say(action.say);
				return done(action.say);
			case "tool": try {
				const result = await runVoiceTool(action);
				const spoken = action.say || result;
				toast.success(action.say || "Done", { description: `“${transcript}”` });
				if (autoSpeakRef.current) await say(spoken);
				return done(result);
			} catch (e) {
				const message = `That didn't work: ${e.message}`;
				toast.error(message);
				if (autoSpeakRef.current) await say(message);
				return done(message);
			}
			default:
				fallbackRef.current?.(transcript);
				return {
					handled: false,
					transcript
				};
		}
	}, [
		navigate,
		say,
		silence
	]);
	const stop = (0, import_react.useCallback)(() => {
		recognizerRef.current?.stop();
		recognizerRef.current = null;
		setListening(false);
		setInterim("");
	}, []);
	const start = (0, import_react.useCallback)(() => {
		if (!isSpeechSupported()) {
			toast.error("Voice input isn't supported in this browser", { description: "Chrome, Edge and other Chromium browsers work best." });
			return;
		}
		if (recognizerRef.current) return;
		stopSpeaking();
		let recognizer;
		try {
			recognizer = createRecognizer(langRef.current, { continuous: true });
		} catch (e) {
			toast.error(e.message);
			return;
		}
		recognizer.onInterim((text) => {
			setInterim(text);
			interimRef.current?.(text);
		});
		recognizer.onResult((text) => {
			handleTranscript(text);
		});
		recognizer.onError((message, code) => {
			toast.error(message);
			if (code === "not-allowed" || code === "service-not-allowed" || code === "audio-capture") stop();
		});
		recognizer.onEnd(() => {
			setListening(false);
			setInterim("");
			recognizerRef.current = null;
		});
		recognizerRef.current = recognizer;
		recognizer.start();
		setListening(true);
	}, [handleTranscript, stop]);
	const toggle = (0, import_react.useCallback)(() => {
		if (listening) stop();
		else start();
	}, [
		listening,
		start,
		stop
	]);
	(0, import_react.useEffect)(() => () => {
		recognizerRef.current?.stop();
		recognizerRef.current = null;
	}, []);
	return {
		supported,
		canSpeak,
		listening,
		speaking,
		interim,
		lastTranscript,
		autoSpeak: prefs.voiceAutoSpeak,
		setAutoSpeak: (on) => setPref("voiceAutoSpeak", on),
		start,
		stop,
		toggle,
		say,
		silence,
		handleTranscript
	};
}
var $$splitComponentImporter = () => import("./assistant-BBcz9lmh.mjs");
var Route = createFileRoute("/assistant")({
	validateSearch: (search) => ({ q: typeof search.q === "string" && search.q.trim() ? search.q : void 0 }),
	head: () => ({ meta: [{ title: "AI Assistant · SOICA finOS" }, {
		name: "description",
		content: "Self-learning AI financial assistant with live data, conversation history, and tool execution."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { getAllTools as a, executeTools as i, VOICE_HELP as n, setNavigationHandler as o, describeCall as r, useVoice as s, Route as t };
