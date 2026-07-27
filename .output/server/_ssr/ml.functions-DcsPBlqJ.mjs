import { c as createServerFn } from "./createServerFn-CIHAFgYl.mjs";
import { a as objectType, i as numberType, r as enumType, s as stringType, t as arrayType } from "../_libs/zod.mjs";
import { t as chatMemory } from "./memory-CvY2skES.mjs";
import { t as createServerRpc } from "./createServerRpc-B90ckaqP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-FaP17-KR.mjs";
import { reviewAlertPy, scoreBatchPy } from "./python-client-CZCjVuGw.mjs";
import { buildCategorySpend, buildMonthlyTimeSeries, classifyMerchant, detectRecurringTransactions, predictCategorySpending, predictNextValue } from "./predictor-REUIL8OD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ml.functions-DcsPBlqJ.js
var userProfiles = /* @__PURE__ */ new Map();
function buildProfile(userId, transactions) {
	const amounts = transactions.map((t) => Math.abs(t.amount));
	const hours = transactions.map((t) => t.hour);
	const avgAmount = amounts.reduce((a, b) => a + b, 0) / (amounts.length || 1);
	const stdAmount = Math.sqrt(amounts.reduce((a, b) => a + (b - avgAmount) ** 2, 0) / (amounts.length || 1));
	const avgHour = hours.reduce((a, b) => a + b, 0) / (hours.length || 1);
	const stdHour = Math.sqrt(hours.reduce((a, b) => a + (b - avgHour) ** 2, 0) / (hours.length || 1));
	const knownMerchants = [...new Set(transactions.map((t) => t.merchant.toLowerCase()))];
	const merchantFrequency = {};
	for (const t of transactions) {
		const key = t.merchant.toLowerCase();
		merchantFrequency[key] = (merchantFrequency[key] ?? 0) + 1;
	}
	const categorySplit = {};
	for (const t of transactions) {
		const cat = t.category ?? "Other";
		categorySplit[cat] = (categorySplit[cat] ?? 0) + Math.abs(t.amount);
	}
	const now = Date.now();
	const weekMs = 6048e5;
	const monthMs = 2592e6;
	const weekTxns = transactions.filter((t) => now - new Date(t.date).getTime() < weekMs);
	const monthTxns = transactions.filter((t) => now - new Date(t.date).getTime() < monthMs);
	const weeklyAvgTotal = weekTxns.reduce((a, t) => a + Math.abs(t.amount), 0) / Math.max(1, weekTxns.length / 7);
	const monthlyAvgTotal = monthTxns.reduce((a, t) => a + Math.abs(t.amount), 0) / Math.max(1, monthTxns.length / 30);
	const daysWithTxns = new Set(transactions.map((t) => new Date(t.date).toDateString())).size;
	const dailyCountAvg = transactions.length / Math.max(1, daysWithTxns);
	const weekendTxns = transactions.filter((t) => {
		const d = new Date(t.date).getDay();
		return d === 0 || d === 6;
	});
	const profile = {
		userId,
		avgAmount,
		stdAmount,
		avgHour,
		stdHour,
		knownMerchants,
		merchantFrequency,
		categorySplit,
		weeklyAvgTotal,
		monthlyAvgTotal,
		dailyCountAvg,
		weekendRatio: transactions.length > 0 ? weekendTxns.length / transactions.length : 0,
		transactionCount: transactions.length,
		lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
	};
	userProfiles.set(userId, profile);
	return profile;
}
function getProfile(userId) {
	return userProfiles.get(userId);
}
function adaptiveThreshold(profile) {
	if (profile.transactionCount < 10) return .25;
	if (profile.transactionCount < 50) return .3;
	if (profile.transactionCount < 200) return .35;
	return .4;
}
function detectAnomaly(amount, merchant, hour, dayOfWeek, context) {
	const profile = getProfile(context.userId) ?? buildProfile(context.userId, context.userTransactions);
	const amounts = context.userTransactions.map((t) => Math.abs(t.amount));
	const meanAmount = amounts.length > 0 ? amounts.reduce((a, b) => a + b, 0) / amounts.length : 0;
	const stdAmount = amounts.length > 1 ? Math.sqrt(amounts.reduce((a, b) => a + (b - meanAmount) ** 2, 0) / amounts.length) : 0;
	const absAmount = Math.abs(amount);
	const zScore = stdAmount > 0 ? (absAmount - meanAmount) / stdAmount : 0;
	const isNewMerchant = !(context.knownMerchants ?? profile.knownMerchants).includes(merchant.toLowerCase());
	const hourZ = profile.stdHour > 0 ? Math.abs(hour - profile.avgHour) / profile.stdHour : 0;
	const weekendAnomaly = (dayOfWeek === 0 || dayOfWeek === 6) && profile.weekendRatio < .1 && absAmount > profile.avgAmount * 1.5;
	const amountRatio = meanAmount > 0 ? absAmount / meanAmount : 1;
	const merchantTxCount = profile.merchantFrequency[merchant.toLowerCase()] ?? 0;
	const isRareMerchant = merchantTxCount > 0 && merchantTxCount < 3;
	const signals = [];
	const weight = adaptiveThreshold(profile);
	const amountSignal = {
		name: "amount_zscore",
		value: Math.abs(zScore),
		threshold: 2.5,
		weight: .25
	};
	signals.push(amountSignal);
	const newMerchantSignal = {
		name: "new_merchant",
		value: isNewMerchant ? 1 : 0,
		threshold: .5,
		weight: .2
	};
	signals.push(newMerchantSignal);
	const hourSignal = {
		name: "hour_anomaly",
		value: hourZ,
		threshold: 2,
		weight: .1
	};
	signals.push(hourSignal);
	const highAmountSignal = {
		name: "high_amount_ratio",
		value: Math.max(0, amountRatio - 1.5),
		threshold: .5,
		weight: .15
	};
	signals.push(highAmountSignal);
	const rareMerchantSignal = {
		name: "rare_merchant",
		value: isRareMerchant ? 1 : 0,
		threshold: .5,
		weight: .1
	};
	signals.push(rareMerchantSignal);
	const weekendSignal = {
		name: "weekend_unusual",
		value: weekendAnomaly ? 1 : 0,
		threshold: .5,
		weight: .05
	};
	signals.push(weekendSignal);
	const velocitySignal = {
		name: "velocity",
		value: profile.weeklyAvgTotal > 0 ? Math.max(0, absAmount / profile.weeklyAvgTotal - .3) : 0,
		threshold: .2,
		weight: .1
	};
	signals.push(velocitySignal);
	const categorySignal = {
		name: "category_deviation",
		value: 0,
		threshold: .5,
		weight: .05
	};
	if (context.category && profile.categorySplit[context.category]) categorySignal.value = absAmount > profile.categorySplit[context.category] / Math.max(1, profile.transactionCount * .1) * 3 ? 1 : 0;
	signals.push(categorySignal);
	let totalScore = 0;
	for (const sig of signals) if (sig.value > sig.threshold) totalScore += sig.weight * Math.min(1, sig.value / sig.threshold);
	totalScore = Math.min(1, totalScore);
	const reasons = [];
	if (Math.abs(zScore) > 2.5) reasons.push(`Amount $${absAmount.toFixed(2)} is ${Math.abs(zScore).toFixed(1)}σ from your mean of $${meanAmount.toFixed(2)}`);
	if (isNewMerchant) reasons.push(`First transaction with "${merchant}"`);
	if (hourZ > 2) reasons.push(`Transaction at ${hour}:00 is unusual for you (typically active around ${Math.round(profile.avgHour)}:00)`);
	if (amountRatio > 2) reasons.push(`Amount is ${(amountRatio * 100).toFixed(0)}% of your typical transaction`);
	if (isRareMerchant) reasons.push(`Only ${merchantTxCount} prior transaction(s) with this merchant`);
	if (weekendAnomaly) reasons.push(`Large weekend transaction differs from your weekday pattern`);
	if (velocitySignal.value > velocitySignal.threshold) reasons.push(`This transaction is ${(absAmount / profile.weeklyAvgTotal * 100).toFixed(0)}% of your weekly average`);
	return {
		isAnomaly: totalScore > weight,
		score: totalScore,
		reason: reasons.length > 0 ? reasons.join("; ") : "Normal transaction",
		signals
	};
}
function detectAnomaliesBatch(userId, transactions) {
	buildProfile(userId, transactions);
	return transactions.map((t) => {
		const otherTxns = transactions.filter((x) => x !== t);
		return {
			...detectAnomaly(t.amount, t.merchant, t.hour, new Date(t.date).getDay(), {
				userId,
				userTransactions: otherTxns,
				category: t.category
			}),
			transaction: t
		};
	});
}
var alertHistory = /* @__PURE__ */ new Map();
function analyzeFraudBatch(userId, transactions) {
	const withIds = transactions.map((t, i) => ({
		...t,
		id: t.id ?? `tx-${i}-${Date.now()}`
	}));
	const profile = buildProfile(userId, withIds.map((t) => ({
		amount: t.amount,
		merchant: t.merchant,
		category: t.category,
		hour: t.hour,
		date: t.date
	})));
	const anomalies = detectAnomaliesBatch(userId, withIds.map((t) => ({
		amount: t.amount,
		merchant: t.merchant,
		category: t.category,
		hour: t.hour,
		date: t.date
	})));
	const alerts = withIds.map((t, i) => {
		const a = anomalies[i];
		return {
			id: `fraud-${t.id}`,
			transactionId: t.id,
			amount: t.amount,
			merchant: t.merchant,
			category: t.category ?? "Other",
			date: t.date,
			score: a.score,
			reason: a.reason,
			signals: a.signals,
			status: a.score > .4 ? "open" : a.score > .2 ? "open" : "auto_dismissed",
			reviewedAt: null,
			reviewedBy: null,
			profileSnapshot: {
				avgAmount: profile.avgAmount,
				stdAmount: profile.stdAmount,
				transactionCount: profile.transactionCount
			}
		};
	});
	alertHistory.set(userId, alerts);
	return alerts;
}
function dismissAlert(userId, alertId) {
	const updated = (alertHistory.get(userId) ?? []).map((a) => a.id === alertId ? {
		...a,
		status: "dismissed",
		reviewedAt: (/* @__PURE__ */ new Date()).toISOString()
	} : a);
	alertHistory.set(userId, updated);
}
function getFraudStats(alerts) {
	const openAlerts = alerts.filter((a) => a.status === "open");
	const today = (/* @__PURE__ */ new Date()).toDateString();
	const todayAlerts = openAlerts.filter((a) => new Date(a.date).toDateString() === today);
	const recentAlerts = openAlerts.filter((a) => Date.now() - new Date(a.date).getTime() < 6048e5);
	const olderAlerts = openAlerts.filter((a) => {
		const d = Date.now() - new Date(a.date).getTime();
		return d >= 6048e5 && d < 12096e5;
	});
	const rc = recentAlerts.length;
	const oc = olderAlerts.length;
	const weeklyTrend = rc > oc * 1.2 ? "up" : rc < oc * .8 ? "down" : "stable";
	const topSignals = {};
	for (const a of openAlerts) for (const sig of a.signals) if (sig.value > sig.threshold) {
		if (!topSignals[sig.name]) topSignals[sig.name] = {
			count: 0,
			totalWeight: 0
		};
		topSignals[sig.name].count++;
		topSignals[sig.name].totalWeight += sig.weight;
	}
	const topSignalsArr = Object.entries(topSignals).map(([name, data]) => ({
		name,
		count: data.count,
		totalWeight: data.totalWeight
	})).sort((a, b) => b.count - a.count);
	const avgScore = openAlerts.length > 0 ? openAlerts.reduce((a, b) => a + b.score, 0) / openAlerts.length : 0;
	const reasonCounts = openAlerts.map((a) => a.reason.split(";")[0].trim()).reduce((acc, r) => {
		acc[r] = (acc[r] ?? 0) + 1;
		return acc;
	}, {});
	const topReason = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "None";
	const profileAges = alerts.filter((a) => a.profileSnapshot?.transactionCount).map((a) => a.profileSnapshot.transactionCount);
	const profileAge = profileAges.length > 0 ? Math.max(...profileAges) : 0;
	return {
		totalScored: alerts.length,
		alerts: openAlerts.length,
		highRisk: openAlerts.filter((a) => a.score > .7).length,
		mediumRisk: openAlerts.filter((a) => a.score > .4 && a.score <= .7).length,
		lowRisk: openAlerts.filter((a) => a.score <= .4).length,
		avgScore,
		topReason,
		dailyCount: todayAlerts.length,
		weeklyTrend,
		profileAge,
		topSignals: topSignalsArr
	};
}
var INTENTS = [
	{
		id: "greeting",
		patterns: [
			"hello",
			"hi",
			"hey",
			"good morning",
			"good evening",
			"what's up",
			"start",
			"begin"
		],
		response: (_v, ctx) => {
			const name = ctx.userName ? ` ${ctx.userName}` : "";
			const h = (/* @__PURE__ */ new Date()).getHours();
			return `${h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"}${name}! I'm your AI CFO. I monitor ${ctx.accountsCount ?? 0} account(s) with ${ctx.flaggedTxns ?? 0} flagged transactions. Ask about spending, fraud, budgets, or anything financial.`;
		},
		category: "general",
		priority: 100,
		learnable: false
	},
	{
		id: "balance",
		patterns: [
			"balance",
			"how much money",
			"my balance",
			"account balance",
			"what do i have",
			"net worth",
			"total",
			"all accounts"
		],
		response: (_, ctx) => {
			if (!ctx.accountsCount) return "I don't have your account data yet. Try Settings > Bank Connection > Sync Now.";
			return `You have ${ctx.accountsCount} linked account${ctx.accountsCount !== 1 ? "s" : ""}.\n${ctx.monthlyIncome ? `• Monthly income: $${Math.round(ctx.monthlyIncome)}\n` : ""}${ctx.monthlyExpenses ? `• Monthly expenses: $${Math.round(ctx.monthlyExpenses)}\n` : ""}${ctx.savingsRate !== void 0 ? `• Savings rate: ${Math.round(ctx.savingsRate * 100)}%\n` : ""}${ctx.healthScore !== void 0 ? `• Financial health: ${Math.round(ctx.healthScore)}/100` : ""}`;
		},
		category: "accounts",
		priority: 90,
		learnable: false
	},
	{
		id: "spending",
		patterns: [
			"spending",
			"where is my money going",
			"spent",
			"expenses",
			"what am i spending on",
			"budget",
			"where did i spend",
			"burn rate"
		],
		response: (_, ctx) => {
			if (!ctx.monthlyExpenses) return "No spending data yet. Sync your bank accounts.";
			return `Your monthly expenses are $${Math.round(ctx.monthlyExpenses)}.${ctx.monthlyIncome ? ` That's ${Math.round(ctx.monthlyExpenses / ctx.monthlyIncome * 100)}% of your $${Math.round(ctx.monthlyIncome)} income.` : ""} ${ctx.healthScore !== void 0 ? `Your health score is ${Math.round(ctx.healthScore)}/100.` : ""} Check the Spending page for category breakdowns.`;
		},
		category: "analytics",
		priority: 80,
		learnable: false
	},
	{
		id: "fraud",
		patterns: [
			"fraud",
			"suspicious",
			"scam",
			"unauthorized",
			"flagged",
			"risk",
			"anomaly",
			"alert",
			"security"
		],
		response: (_, ctx) => {
			if (!ctx.flaggedTxns || ctx.flaggedTxns === 0) return "✅ No suspicious activity detected. All transactions appear normal based on your spending patterns.";
			return `⚠️ I've flagged ${ctx.flaggedTxns} transaction${ctx.flaggedTxns !== 1 ? "s" : ""} for review.\n\nGo to the **Fraud Detection** page for details. Each alert includes:\n• Risk score (0-100%)\n• ML signal breakdown\n• Specific reasons why it was flagged\n\nWould you like me to describe how the scoring works?`;
		},
		category: "security",
		priority: 85,
		learnable: false
	},
	{
		id: "fraud_explain",
		patterns: [
			"how fraud works",
			"how does fraud detection work",
			"fraud scoring",
			"how do you detect",
			"ml signals",
			"scoring algorithm"
		],
		response: () => `I use 8 statistical signals to score every transaction:\n\n1. **Amount z-score** (25% weight) — how far from your average\n2. **New merchant** (20%) — first time with this payee\n3. **Hour anomaly** (10%) — unusual time of day\n4. **High amount ratio** (15%) — amount vs your normal range\n5. **Rare merchant** (10%) — very infrequent merchant\n6. **Weekend unusual** (5%) — large weekend transactions\n7. **Spending velocity** (10%) — transaction vs weekly avg\n8. **Category deviation** (5%) — unusual for this category\n\nThresholds adapt as you make more transactions.`,
		category: "security",
		priority: 84,
		learnable: false
	},
	{
		id: "savings",
		patterns: [
			"save",
			"saving",
			"savings",
			"emergency fund",
			"goal",
			"rainy day",
			"retirement",
			"nest egg"
		],
		response: (_, ctx) => {
			if (ctx.savingsRate === void 0) return "Sync your accounts to analyze savings.";
			const rate = ctx.savingsRate;
			if (rate < .05) return `You're saving ${Math.round(rate * 100)}% — that's below the recommended 20%. Even cutting $${Math.round((ctx.monthlyExpenses ?? 2e3) * .05)}/mo in dining would make a difference. Check the Budget page for suggestions.`;
			if (rate < .1) return `You're saving ${Math.round(rate * 100)}%. The 20% target would mean saving $${Math.round((ctx.monthlyIncome ?? 5e3) * .2)}/mo. You're $${Math.round((ctx.monthlyIncome ?? 5e3) * .2 - (ctx.monthlySavings ?? 500))}/mo away.`;
			if (rate < .2) return `You're saving ${Math.round(rate * 100)}% — good progress! The recommended 20% target is within reach. Keep it up.`;
			return `Excellent — you're saving ${Math.round(rate * 100)}%! That's above the 20% benchmark. Your future self will thank you.`;
		},
		category: "analytics",
		priority: 75,
		learnable: false
	},
	{
		id: "predict",
		patterns: [
			"predict",
			"forecast",
			"future",
			"will i",
			"projection",
			"trend",
			"outlook",
			"expect"
		],
		response: (_, ctx) => {
			if (!ctx.monthlyExpenses) return "I need transaction history to forecast. Sync your accounts first.";
			return `Based on your history, your spending outlook is **${ctx.healthScore !== void 0 && ctx.healthScore > 65 ? "stable with slight growth" : "requires attention"}**.\n\n• Current monthly: $${Math.round(ctx.monthlyExpenses)}\n${ctx.monthlyIncome ? `• Income: $${Math.round(ctx.monthlyIncome)}/mo\n` : ""}• The Insights page has detailed ML-powered forecasts with confidence intervals.\n\nWould you like specific predictions for a category like dining or subscriptions?`;
		},
		category: "analytics",
		priority: 70,
		learnable: false
	},
	{
		id: "sync",
		patterns: [
			"sync",
			"refresh",
			"update",
			"latest",
			"recent transactions",
			"pull",
			"fetch"
		],
		response: (_, ctx) => {
			if (ctx.lastSyncAt) return `Last synced ${new Date(ctx.lastSyncAt).toLocaleString()}. Go to **Settings > Bank Connection** and click **Sync Now** to pull the latest data from your bank.`;
			return "No sync history found. Go to **Settings > Bank Connection** and click **Sync Now**.";
		},
		category: "system",
		priority: 65,
		learnable: false
	},
	{
		id: "health",
		patterns: [
			"health",
			"score",
			"how am i doing",
			"financial health",
			"rating",
			"report card",
			"grade"
		],
		response: (_, ctx) => {
			if (ctx.healthScore === void 0) return "I need your data to calculate a health score.";
			const s = ctx.healthScore;
			return `Your financial health: **${Math.round(s)}/100** — ${s >= 80 ? "Excellent 🟢" : s >= 60 ? "Good 💪" : s >= 40 ? "Fair ⚠️" : "Needs attention 🔴"}\n\n${s >= 80 ? "Great habits! Keep saving and investing." : ""}${s >= 60 && s < 80 ? "Doing well! Increasing your savings rate would boost this score." : ""}${s >= 40 && s < 60 ? "Focus on reducing debt and building an emergency fund." : ""}${s < 40 ? "Consider reviewing your budget and cutting discretionary spending." : ""}\n\nBreakdown available on the Health page.`;
		},
		category: "analytics",
		priority: 60,
		learnable: false
	},
	{
		id: "help",
		patterns: [
			"help",
			"what can you do",
			"capabilities",
			"commands",
			"options",
			"menu",
			"guide",
			"tutorial"
		],
		response: () => "I'm your AI CFO with live access to your financial data. Here's what I can do:\n\n💰 **Accounts** — balances, net worth, account details\n📊 **Spending** — category breakdown, trends, burn rate\n🛡️ **Fraud** — anomaly detection, risk scoring, alerts\n💳 **Savings** — rate analysis, goal tracking, tips\n🔮 **Predictions** — ML forecasts, trends, projections\n📈 **Health** — financial health score, rating breakdown\n📋 **Budgets** — category budgets, comparisons, limits\n🧾 **Transactions** — history, search, categorization\n🔄 **Sync** — latest bank data, refresh status\n🎯 **Recommendations** — personalized money tips\n\nJust ask naturally!",
		category: "general",
		priority: 50,
		learnable: false
	},
	{
		id: "thanks",
		patterns: [
			"thanks",
			"thank you",
			"appreciate",
			"helpful",
			"great",
			"awesome",
			"cool"
		],
		response: () => "You're welcome! Anything else I can help you with? I'm here 24/7 to track your finances.",
		category: "general",
		priority: 40,
		learnable: false
	},
	{
		id: "income",
		patterns: [
			"income",
			"earnings",
			"salary",
			"pay",
			"deposit",
			"making",
			"revenue",
			"incoming"
		],
		response: (_, ctx) => {
			if (!ctx.monthlyIncome) return "I don't have income data yet. Sync your accounts.";
			return `Your monthly income is **$${Math.round(ctx.monthlyIncome)}** ($${Math.round(ctx.monthlyIncome * 12)}/yr).${ctx.monthlyExpenses ? ` After expenses of $${Math.round(ctx.monthlyExpenses)}/mo, you net $${Math.round(ctx.monthlyIncome - ctx.monthlyExpenses)}/mo.` : ""}`;
		},
		category: "analytics",
		priority: 55,
		learnable: false
	},
	{
		id: "budget_advice",
		patterns: [
			"budget tip",
			"save money",
			"how to save",
			"reduce spending",
			"cut costs",
			"spend less",
			"money tip"
		],
		response: () => "Here are proven strategies:\n\n1. **50/30/20 rule** — 50% needs, 30% wants, 20% savings\n2. **Audit subscriptions** — cancel unused services\n3. **Cook more** — home cooking saves ~60% vs dining out\n4. **Pay yourself first** — automate savings on payday\n5. **24-hour rule** — wait a day before non-essential purchases\n\nCheck your Budget page for AI-category suggestions tailored to your spending.",
		category: "advice",
		priority: 45,
		learnable: false
	},
	{
		id: "subscriptions",
		patterns: [
			"subscription",
			"recurring",
			"membership",
			"auto pay",
			"monthly charge",
			"sub",
			"streaming"
		],
		response: () => "I can help identify recurring charges. Check your transactions for regular payments. Common forgotten subscriptions: streaming services, cloud storage, gym memberships, app subscriptions, and insurance policies. Use the Search page with 'subscription' to find them.",
		category: "analytics",
		priority: 35,
		learnable: false
	},
	{
		id: "transactions",
		patterns: [
			"transaction",
			"recent",
			"history",
			"activity",
			"movement",
			"charges",
			"payments"
		],
		response: (_, ctx) => `You can view all transactions on the **Transactions** page. ${ctx.accountsCount ? `Across your ${ctx.accountsCount} account(s).` : ""} Use the Search page to find specific merchants or amounts.`,
		category: "accounts",
		priority: 30,
		learnable: false
	},
	{
		id: "categories",
		patterns: [
			"category",
			"categories",
			"group",
			"type",
			"classify",
			"merchant type"
		],
		response: () => "Transactions are auto-classified into categories using ML pattern matching. The system recognizes 16+ categories: Food & Dining, Housing, Transport, Shopping, Bills, Healthcare, Income, Subscriptions, Travel, Entertainment, and more. Check the Categories page for your breakdown.",
		category: "analytics",
		priority: 25,
		learnable: false
	},
	{
		id: "goals",
		patterns: [
			"goal",
			"target",
			"objective",
			"aim",
			"plan",
			"saving for"
		],
		response: () => "You can set savings goals on the **Goals** page. Each goal tracks progress toward a target amount. I can help suggest realistic timelines based on your savings rate.",
		category: "features",
		priority: 20,
		learnable: false
	},
	{
		id: "recommendations",
		patterns: [
			"recommend",
			"suggest",
			"advise",
			"what should i do",
			"optimize",
			"improve"
		],
		response: () => "Visit the **Recommendations** page for AI-curated suggestions personalized to your financial data. These are ranked by impact — from canceling duplicates to optimizing credit card usage.",
		category: "advice",
		priority: 15,
		learnable: false
	},
	{
		id: "reports",
		patterns: [
			"report",
			"statement",
			"summary",
			"pdf",
			"download",
			"export"
		],
		response: () => "Go to the **Reports** page to download monthly statements, quarterly overviews, tax summaries, and transaction exports in PDF or CSV format.",
		category: "features",
		priority: 10,
		learnable: false
	},
	{
		id: "investments",
		patterns: [
			"invest",
			"stock",
			"portfolio",
			"etf",
			"mutual fund",
			"retirement",
			"401k",
			"ira",
			"robinhood"
		],
		response: () => "Investment tracking is available on the Accounts page. While I can show your investment account balances, detailed portfolio analysis is coming soon. For now, I can help optimize your savings rate.",
		category: "features",
		priority: 8,
		learnable: false
	},
	{
		id: "bills",
		patterns: [
			"bill",
			"due",
			"upcoming",
			"pay",
			"payment due",
			"autopay",
			"scheduled"
		],
		response: () => "Check the Dashboard for upcoming bills. Payment scheduling is available on the **Payments** page. I can help you track due dates and set up autopay reminders.",
		category: "features",
		priority: 12,
		learnable: false
	},
	{
		id: "cashflow",
		patterns: [
			"cash flow",
			"runway",
			"burn rate",
			"incoming vs outgoing",
			"net cash",
			"surplus",
			"deficit"
		],
		response: (_, ctx) => {
			if (!ctx.monthlyIncome || !ctx.monthlyExpenses) return "I need income and expense data to analyze cash flow.";
			const net = ctx.monthlyIncome - ctx.monthlyExpenses;
			return `Your monthly cash flow:\n• **In:** $${Math.round(ctx.monthlyIncome)}\n• **Out:** $${Math.round(ctx.monthlyExpenses)}\n• **Net:** ${net >= 0 ? "+" : "-"}$${Math.abs(Math.round(net))}\n\n${net > 0 ? `✅ Positive cash flow of $${Math.round(net)}/mo — that's ${Math.round(net / ctx.monthlyIncome * 100)}% of income.` : `⚠️ You're spending more than you earn by $${Math.abs(Math.round(net))}/mo. Check the Budget page for cuts.`}`;
		},
		category: "analytics",
		priority: 68,
		learnable: false
	},
	{
		id: "compare",
		patterns: [
			"compare",
			"vs",
			"versus",
			"last month",
			"month over month",
			"change",
			"difference",
			"better or worse"
		],
		response: () => "The **Insights** page shows month-over-month comparisons for income, expenses, and category spending with trend indicators.",
		category: "analytics",
		priority: 22,
		learnable: false
	},
	{
		id: "largest",
		patterns: [
			"largest",
			"biggest",
			"most expensive",
			"top spend",
			"highest",
			"max"
		],
		response: () => "Your largest expenses are visible in the category breakdown on the **Spending** page. Typically Housing, Food & Dining, and Transport are the top categories for most users.",
		category: "analytics",
		priority: 18,
		learnable: false
	},
	{
		id: "notifications",
		patterns: [
			"notification",
			"alert",
			"remind",
			"notify",
			"push",
			"email"
		],
		response: () => "You can manage notification preferences in **Settings**. Options include push notifications, email digests, fraud alerts (always on), and bill reminders.",
		category: "system",
		priority: 5,
		learnable: false
	},
	{
		id: "setup",
		patterns: [
			"setup",
			"connect bank",
			"link account",
			"add account",
			"new bank",
			"start"
		],
		response: () => "To connect your bank: go to **Settings > Bank Connection** and click **Seed Sandbox** (for demo) or **Sync Now**. The system uses OBIE open banking APIs to pull your accounts, balances, and transactions.",
		category: "system",
		priority: 3,
		learnable: false
	},
	{
		id: "model",
		patterns: [
			"how are you built",
			"technology",
			"ml model",
			"ai model",
			"algorithm",
			"behind the scenes"
		],
		response: () => "I'm built with 3 ML engines:\n\n1. **Predictor** — Holt-Winters exponential smoothing + linear regression + seasonal decomposition for time-series forecasting\n2. **Anomaly Detector** — 8-signal statistical scoring with adaptive per-user thresholds\n3. **Classifier** — Pattern-matching merchant → category mapping (16 categories)\n\nAll models run in-browser/server-side in TypeScript — no external API calls. I learn from your feedback and transaction history.",
		category: "system",
		priority: 2,
		learnable: false
	}
];
var FALLBACKS = [
	[/account.*open|open.*account/i, "You can create a new account from the **Accounts** page. Click 'Link Account' — this creates a test account in the bank sandbox via the OBIE POST /accounts endpoint."],
	[/transfer|send|move.*money/, "Payments and transfers are handled on the **Payments** page. I can help review your transaction history but actual transfers go through the payment interface."],
	[/tax/, "Tax reports are available on the **Reports** page. Download monthly statements and annual summaries. For specific tax advice, consult a qualified accountant."],
	[/credit.*score|fico/i, "Your credit score isn't directly available through the app yet. However, healthy financial habits — on-time payments, low credit utilization, diverse accounts — all help build your score over time."],
	[/loan|borrow|mortgage/i, "Loan tracking is available on the Accounts page. I can help you understand your debt-to-income ratio and suggest payoff strategies."],
	[/budget.*create|create.*budget|new budget/i, "Budgets are managed on the **Budget** page. The AI suggests category limits based on your historical spending patterns."],
	[/dark mode|theme|appearance/i, "Theme settings are in **Settings > Appearance**. You can switch between Light, Dark, and System modes."],
	[/security|password|2fa|two.factor/i, "Security settings are in **Settings > Security**. Two-factor authentication is available and recommended."]
];
function findBestIntent(input, intents) {
	const lower = input.toLowerCase();
	let best = null;
	for (const intent of intents) for (const pattern of intent.patterns) {
		let score = 0;
		const pWords = pattern.split(" ");
		for (const pw of pWords) if (lower.includes(pw)) score += 1 / pWords.length;
		if (score > 0 && (!best || score > best.score)) best = {
			intent,
			vars: { input },
			score
		};
	}
	return best;
}
function generateFallback(input) {
	const lower = input.toLowerCase();
	for (const [pattern, response] of FALLBACKS) if (pattern.test(lower)) return response;
	const learned = chatMemory.findLearned(input);
	if (learned) return learned;
	return `I'm not sure I understand "${input}". Try asking about:\n\n💰 "What's my balance?"\n📊 "Where am I spending?"\n🛡️ "Any fraud alerts?"\n💳 "How's my savings?"\n🔮 "Predict my spending"\n📈 "Financial health"\n\nOr say "help" for everything I can do.`;
}
function processMessage(input, context, memory) {
	const mem = memory ?? chatMemory;
	mem.addMessage({
		role: "user",
		content: input,
		timestamp: Date.now()
	});
	const best = findBestIntent(input, INTENTS);
	let response;
	if (best && best.score > .25) {
		const { intent, vars } = best;
		response = typeof intent.response === "function" ? intent.response(vars, context) : intent.response;
	} else response = generateFallback(input);
	mem.addMessage({
		role: "assistant",
		content: response,
		timestamp: Date.now()
	});
	return response;
}
function learnFromFeedback(input, correctResponse) {
	chatMemory.learn(input, correctResponse);
}
function getChatHistory() {
	return chatMemory.getAll();
}
var getPrediction_createServerFn_handler = createServerRpc({
	id: "e9950d29ab0b7cb8b15fc5b40e10fd62693d1fe072611691613eef6bbab5c84b",
	name: "getPrediction",
	filename: "src/lib/ml.functions.ts"
}, (opts) => getPrediction.__executeServer(opts));
var getPrediction = createServerFn({ method: "POST" }).validator(objectType({
	values: arrayType(numberType()),
	periods: numberType().optional().default(7)
})).handler(getPrediction_createServerFn_handler, async ({ data }) => predictNextValue(data.values, data.periods));
var categorizeTx_createServerFn_handler = createServerRpc({
	id: "9d9c32aec29fb047fc2f0c840dcaf9a54fa812b7ce2acf12d29073949aa20c08",
	name: "categorizeTx",
	filename: "src/lib/ml.functions.ts"
}, (opts) => categorizeTx.__executeServer(opts));
var categorizeTx = createServerFn({ method: "POST" }).validator(objectType({
	merchant: stringType(),
	amount: numberType(),
	description: stringType().optional().default("")
})).handler(categorizeTx_createServerFn_handler, async ({ data }) => classifyMerchant(data.merchant, data.description));
var getCategorySpend_createServerFn_handler = createServerRpc({
	id: "cfbe1aac6d35eeedeb09435953050bc66f2c731887ad20a435e701b92be5b626",
	name: "getCategorySpend",
	filename: "src/lib/ml.functions.ts"
}, (opts) => getCategorySpend.__executeServer(opts));
var getCategorySpend = createServerFn({ method: "POST" }).validator(objectType({ transactions: arrayType(objectType({
	amount: numberType(),
	merchant: stringType(),
	description: stringType().optional(),
	date: stringType()
})) })).handler(getCategorySpend_createServerFn_handler, async ({ data }) => buildCategorySpend(data.transactions));
var getMonthlyTimeSeries_createServerFn_handler = createServerRpc({
	id: "22000cdab57235606499fe499b58aaa48c73dbb91ef20667b9d156d12b85a626",
	name: "getMonthlyTimeSeries",
	filename: "src/lib/ml.functions.ts"
}, (opts) => getMonthlyTimeSeries.__executeServer(opts));
var getMonthlyTimeSeries = createServerFn({ method: "POST" }).validator(objectType({
	transactions: arrayType(objectType({
		amount: numberType(),
		date: stringType()
	})),
	months: numberType().optional().default(12)
})).handler(getMonthlyTimeSeries_createServerFn_handler, async ({ data }) => buildMonthlyTimeSeries(data.transactions, data.months));
var getRecurringTxns_createServerFn_handler = createServerRpc({
	id: "c085a54ac84e06ee1f6dce3da4751c5f63948bac5740a4fed53cfe9360eace47",
	name: "getRecurringTxns",
	filename: "src/lib/ml.functions.ts"
}, (opts) => getRecurringTxns.__executeServer(opts));
var getRecurringTxns = createServerFn({ method: "POST" }).validator(objectType({ transactions: arrayType(objectType({
	merchant: stringType(),
	amount: numberType(),
	date: stringType()
})) })).handler(getRecurringTxns_createServerFn_handler, async ({ data }) => detectRecurringTransactions(data.transactions));
var getCategoryPredictions_createServerFn_handler = createServerRpc({
	id: "56cf1f6ca6aba8e5d22cd01eb8503806b40eab42b750d6a058f876149eac8858",
	name: "getCategoryPredictions",
	filename: "src/lib/ml.functions.ts"
}, (opts) => getCategoryPredictions.__executeServer(opts));
var getCategoryPredictions = createServerFn({ method: "POST" }).validator(objectType({ transactions: arrayType(objectType({
	amount: numberType(),
	merchant: stringType(),
	description: stringType().optional(),
	date: stringType()
})) })).handler(getCategoryPredictions_createServerFn_handler, async ({ data }) => predictCategorySpending(data.transactions));
var detectFraud_createServerFn_handler = createServerRpc({
	id: "c41661a11d5e4c11202a35545e47b78395aaf86b08e2894ce631ab3b65c2a7ee",
	name: "detectFraud",
	filename: "src/lib/ml.functions.ts"
}, (opts) => detectFraud.__executeServer(opts));
var detectFraud = createServerFn({ method: "POST" }).validator(objectType({
	userId: stringType(),
	transactions: arrayType(objectType({
		id: stringType().optional(),
		amount: numberType(),
		merchant: stringType(),
		category: stringType().optional(),
		hour: numberType(),
		date: stringType()
	}))
})).handler(detectFraud_createServerFn_handler, async ({ data }) => {
	try {
		const py = await scoreBatchPy(data.userId, data.transactions);
		return {
			alerts: py.alerts,
			stats: py.stats,
			engine: "python"
		};
	} catch (e) {
		console.warn(`[fraud] python engine unavailable (${e.message}) — using TS fallback. Start it with: npm run fraud`);
		const alerts = analyzeFraudBatch(data.userId, data.transactions);
		return {
			alerts,
			stats: getFraudStats(alerts),
			engine: "typescript"
		};
	}
});
var reviewFraudAlert_createServerFn_handler = createServerRpc({
	id: "64eada12aed12a715d83856e73e0554fa8e5e7c9d993e0a77985428578feda8b",
	name: "reviewFraudAlert",
	filename: "src/lib/ml.functions.ts"
}, (opts) => reviewFraudAlert.__executeServer(opts));
var reviewFraudAlert = createServerFn({ method: "POST" }).validator(objectType({
	userId: stringType(),
	alertId: stringType(),
	status: enumType([
		"reviewed",
		"dismissed",
		"open"
	])
})).handler(reviewFraudAlert_createServerFn_handler, async ({ data }) => {
	try {
		return { ok: (await reviewAlertPy(data.userId, data.alertId, data.status)).ok };
	} catch {
		if (data.status === "dismissed") dismissAlert(data.userId, data.alertId);
		return { ok: true };
	}
});
var chatMessage_createServerFn_handler = createServerRpc({
	id: "c2eb9497a64ed3ab1bb78d0046281a9bc1ccd2fd854468495c69d9309a410edc",
	name: "chatMessage",
	filename: "src/lib/ml.functions.ts"
}, (opts) => chatMessage.__executeServer(opts));
var chatMessage = createServerFn({ method: "POST" }).validator(objectType({
	message: stringType(),
	context: objectType({
		userName: stringType().optional(),
		accountsCount: numberType().optional(),
		monthlyIncome: numberType().optional(),
		monthlyExpenses: numberType().optional(),
		monthlySavings: numberType().optional(),
		savingsRate: numberType().optional(),
		healthScore: numberType().optional(),
		flaggedTxns: numberType().optional(),
		lastSyncAt: stringType().optional()
	})
})).handler(chatMessage_createServerFn_handler, async ({ data }) => {
	const ctx = {
		recentMessages: [],
		...data.context
	};
	return { response: processMessage(data.message, ctx) };
});
var chatFeedback_createServerFn_handler = createServerRpc({
	id: "3dcd4e34eefb05e285f14ee83957f291b45deb513d4a67266f7505c62aba6d5e",
	name: "chatFeedback",
	filename: "src/lib/ml.functions.ts"
}, (opts) => chatFeedback.__executeServer(opts));
var chatFeedback = createServerFn({ method: "POST" }).validator(objectType({
	message: stringType(),
	correctResponse: stringType()
})).handler(chatFeedback_createServerFn_handler, async ({ data }) => {
	learnFromFeedback(data.message, data.correctResponse);
	return { success: true };
});
var getChatHistoryApi_createServerFn_handler = createServerRpc({
	id: "7b9e1897e4e87d26f154f2cf671834a2c4722afe39f984598d810024f998920f",
	name: "getChatHistoryApi",
	filename: "src/lib/ml.functions.ts"
}, (opts) => getChatHistoryApi.__executeServer(opts));
var getChatHistoryApi = createServerFn({ method: "GET" }).handler(getChatHistoryApi_createServerFn_handler, async () => {
	return getChatHistory();
});
var storeApiKey_createServerFn_handler = createServerRpc({
	id: "6d1515e82f4b716cc4cfa49a4def8c1749bd0ecc6eedb3272e0fc4f9bcbbdd6c",
	name: "storeApiKey",
	filename: "src/lib/ml.functions.ts"
}, (opts) => storeApiKey.__executeServer(opts));
var storeApiKey = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator(objectType({
	key: stringType(),
	value: stringType()
})).handler(storeApiKey_createServerFn_handler, async ({ data, context }) => {
	const { supabase, userId } = context;
	const { error } = await supabase.from("user_settings").upsert({
		user_id: userId,
		key: data.key,
		value: data.value
	}, { onConflict: "user_id,key" });
	if (error) throw new Error(`Failed to store setting: ${error.message}`);
	return { success: true };
});
var getApiKey_createServerFn_handler = createServerRpc({
	id: "e8a6c32548bc4a407a0640aa97636d0650554ad26dd07e242277a522cad5e105",
	name: "getApiKey",
	filename: "src/lib/ml.functions.ts"
}, (opts) => getApiKey.__executeServer(opts));
var getApiKey = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator(objectType({ key: stringType() })).handler(getApiKey_createServerFn_handler, async ({ data, context }) => {
	const { supabase, userId } = context;
	const { data: row, error } = await supabase.from("user_settings").select("value").eq("user_id", userId).eq("key", data.key).maybeSingle();
	if (error) throw new Error(`Failed to fetch setting: ${error.message}`);
	return { value: row?.value ?? null };
});
//#endregion
export { categorizeTx_createServerFn_handler, chatFeedback_createServerFn_handler, chatMessage_createServerFn_handler, detectFraud_createServerFn_handler, getApiKey_createServerFn_handler, getCategoryPredictions_createServerFn_handler, getCategorySpend_createServerFn_handler, getChatHistoryApi_createServerFn_handler, getMonthlyTimeSeries_createServerFn_handler, getPrediction_createServerFn_handler, getRecurringTxns_createServerFn_handler, reviewFraudAlert_createServerFn_handler, storeApiKey_createServerFn_handler };
