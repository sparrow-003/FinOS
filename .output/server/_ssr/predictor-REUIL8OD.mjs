//#region node_modules/.nitro/vite/services/ssr/assets/predictor-REUIL8OD.js
var CATEGORY_PATTERNS = [
	[/grocery|supermarket|food|restaurant|cafe|dining|takeaway|mcdonald|starbucks|chipotle|subway|pizza|burger|kfc|wendy|taco|donut|bagel|deli|grill|sushi|buffet|bakery/i, "Food & Dining"],
	[/rent|mortgage|property|realty|lease|apartment|homeowner|hoa|management/i, "Housing"],
	[/uber|lyft|taxi|gas|fuel|parking|transit|train|bus|airline|flight|toll|metro|rail|shuttle|ferry|bike/i, "Transport"],
	[/netflix|spotify|apple|subscription|membership|patreon|hulu|disney|hbo|paramount|peacock|amazon.prime|dropbox|icloud|google.one|notion|figma|slack|zoom|microsoft.365|adobe|canva|medium|substack|audible|kindle|evernote/i, "Subscriptions"],
	[/amazon|walmart|target|online|shopping|store|mall|best.buy|costco|kroger|homedepot|lowes|ikea|nike|zara|hm|gap|macy|ebay|etsy|wish|shopify|checkout/i, "Shopping"],
	[/electric|utility|water|phone|internet|bill|comcast|verizon|at&t|t.mobile|sprint|spectrum|pg&e|power|gas|sewage|trash|recycling/i, "Bills & Utilities"],
	[/doctor|hospital|pharmacy|health|dental|medical|insurance|clinic|optometrist|therapy|wellness|gym|fitness|vitamin|rx|medication|hospital|urgent.care/i, "Healthcare"],
	[/salary|payroll|direct.deposit|income|wage|dividend|bonus|consulting|freelance|contract|gig|upwork|fiverr|royalty/iu, "Income"],
	[/transfer|payment|venmo|zelle|paypal|cashapp|wise|remitly|moneygram|western.union|wire/i, "Transfers"],
	[/atm|withdrawal|cash|check/i, "Cash"],
	[/hotel|airbnb|booking|expedia|hotel|motel|lodging|resort|vacation|travel|trip|marriott|hilton|hyatt/i, "Travel"],
	[/invest|stock|etf|mutual.fund|ira|401k|roth|brokerage|robinhood|vanguard|fidelity|schwab|acorns|betterment|wealthfront|crypto|bitcoin|coinbase/i, "Investments"],
	[/education|tuition|school|university|college|coursera|udemy|skillshare|books|kindle|audible|library/i, "Education"],
	[/charity|donation|nonprofit|ngo|give|pledge|sponsor|fundraiser|go.fundme|kiva/i, "Donations"],
	[/pet|veterinary|vet|petstore|petsmart|petco|dog|cat|grooming|boarding/i, "Pets"],
	[/entertainment|movie|cinema|theater|concert|event|ticket|amusement|park|zoo|museum|arcade|bowling|mini.golf|escape.room/i, "Entertainment"]
];
function classifyMerchant(merchant, description = "") {
	const text = `${merchant} ${description}`.toLowerCase();
	for (const [pattern, category] of CATEGORY_PATTERNS) if (pattern.test(text)) return category;
	return "Other";
}
function buildCategorySpend(transactions) {
	const byCategory = {};
	for (const t of transactions) {
		const cat = classifyMerchant(t.merchant, t.description);
		const amount = Math.abs(t.amount);
		byCategory[cat] = (byCategory[cat] ?? 0) + amount;
	}
	return byCategory;
}
function buildMonthlyTimeSeries(transactions, months = 12) {
	const series = [];
	const now = /* @__PURE__ */ new Date();
	for (let m = months - 1; m >= 0; m--) {
		const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
		const monthStr = d.toISOString().slice(0, 7);
		const nextMonth = new Date(d.getFullYear(), d.getMonth() + 1, 1);
		const monthTxns = transactions.filter((t) => {
			const td = new Date(t.date);
			return td >= d && td < nextMonth;
		});
		const income = monthTxns.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
		const expense = monthTxns.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
		series.push({
			month: monthStr,
			income,
			expense,
			net: income - expense
		});
	}
	return series;
}
function linearRegression(values) {
	const n = values.length;
	if (n < 2) return {
		slope: 0,
		intercept: values[0] ?? 0,
		r2: 0
	};
	const xMean = (n - 1) / 2;
	const yMean = values.reduce((a, b) => a + b, 0) / n;
	let num = 0, den = 0, ssRes = 0, ssTot = 0;
	for (let i = 0; i < n; i++) {
		num += (i - xMean) * (values[i] - yMean);
		den += (i - xMean) ** 2;
	}
	const slope = den === 0 ? 0 : num / den;
	const intercept = yMean - slope * xMean;
	for (let i = 0; i < n; i++) {
		const pred = intercept + slope * i;
		ssRes += (values[i] - pred) ** 2;
		ssTot += (values[i] - yMean) ** 2;
	}
	return {
		slope,
		intercept,
		r2: ssTot === 0 ? 0 : 1 - ssRes / ssTot
	};
}
function exponentialSmoothing(values, alpha = .3) {
	if (values.length === 0) return [];
	const result = [values[0]];
	for (let i = 1; i < values.length; i++) result.push(alpha * values[i] + (1 - alpha) * result[i - 1]);
	return result;
}
function holtWinters(values, alpha = .3, beta = .1, gamma = .1, period = 7) {
	if (values.length < period + 2) return {
		level: exponentialSmoothing(values, alpha),
		trend: [],
		seasonal: []
	};
	const seasonal = [];
	for (let i = 0; i < period; i++) {
		let sum = 0, count = 0;
		for (let j = i; j < values.length; j += period) {
			sum += values[j];
			count++;
		}
		seasonal.push(count > 0 ? sum / count : 0);
	}
	const seasonMean = seasonal.reduce((a, b) => a + b, 0) / period;
	const initSeasonal = seasonal.map((s) => seasonMean > 0 ? s / seasonMean : 1);
	let level = values[0] / (initSeasonal[0] || 1);
	let trend = values.length > 1 ? (values[1] / (initSeasonal[1] || 1) - level) * .5 : 0;
	const levelOut = [level];
	const trendOut = [trend];
	const seasonalOut = [...initSeasonal];
	for (let i = 0; i < values.length; i++) {
		if (i === 0) continue;
		const si = i % period;
		const prevLevel = level;
		level = alpha * (values[i] / (seasonalOut[si] || 1)) + (1 - alpha) * (level + trend);
		trend = beta * (level - prevLevel) + (1 - beta) * trend;
		seasonalOut[si] = gamma * (values[i] / level) + (1 - gamma) * seasonalOut[si];
		levelOut.push(level);
		trendOut.push(trend);
	}
	return {
		level: levelOut,
		trend: trendOut,
		seasonal: seasonalOut.slice(0, period)
	};
}
function detectSeasonality(values, period = 7) {
	if (values.length < period * 2) return [];
	const seasonal = [];
	for (let i = 0; i < period; i++) {
		let sum = 0, count = 0;
		for (let j = i; j < values.length; j += period) {
			sum += values[j];
			count++;
		}
		seasonal.push(count > 0 ? sum / count : 0);
	}
	const mean = seasonal.reduce((a, b) => a + b, 0) / seasonal.length;
	return seasonal.map((s) => mean === 0 ? 0 : s / mean);
}
function computeVolatility(values) {
	if (values.length < 4) return 0;
	const returns = [];
	for (let i = 1; i < values.length; i++) if (values[i - 1] > 0) returns.push((values[i] - values[i - 1]) / values[i - 1]);
	if (returns.length === 0) return 0;
	const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
	const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / returns.length;
	return Math.sqrt(variance);
}
function detectRegime(reg, values) {
	const avg = values.reduce((a, b) => a + b, 0) / values.length;
	if (reg.r2 > .4) {
		if (reg.slope > avg * .01) return "bullish";
		if (reg.slope < -avg * .01) return "bearish";
	}
	return "neutral";
}
function predictNextValue(values, periods = 7) {
	if (values.length < 2) {
		const v = values[0] ?? 0;
		return {
			forecast: Array.from({ length: periods }, (_, i) => ({
				date: new Date(Date.now() + i * 864e5).toISOString().slice(0, 10),
				actual: null,
				predicted: v,
				upperBound: v * 1.1,
				lowerBound: v * .9
			})),
			trend: "stable",
			confidence: 0,
			nextValue: v,
			seasonality: [],
			volatility: 0,
			anomalyProbability: 0,
			regime: "neutral"
		};
	}
	const smoothed = exponentialSmoothing(values);
	const reg = linearRegression(values);
	const seasonal = detectSeasonality(values, 7);
	const hw = holtWinters(values, .3, .1, .1, 7);
	const volatility = computeVolatility(values);
	const lastVal = values[values.length - 1];
	const smoothedVal = smoothed[smoothed.length - 1];
	const regVal = reg.intercept + reg.slope * (values.length - 1);
	const hwVal = hw.level.length > 0 ? hw.level[hw.level.length - 1] + (hw.trend.length > 0 ? hw.trend[hw.trend.length - 1] : 0) : smoothedVal;
	const blended = smoothedVal * .25 + regVal * .25 + hwVal * .3 + lastVal * .2;
	const confidence = Math.min(.95, Math.max(.1, reg.r2 * .4 + .3 + Math.max(0, 1 - volatility) * .2));
	const residuals = values.map((v, i) => Math.abs(v - (reg.intercept + reg.slope * i)));
	const mae = residuals.reduce((a, b) => a + b, 0) / values.length;
	const maxResidual = Math.max(...residuals);
	const anomalyProbability = Math.min(1, maxResidual / (mae * 3 || 1));
	const forecast = [];
	for (let i = 1; i <= periods; i++) {
		const idx = values.length - 1 + i;
		const trendComp = reg.intercept + reg.slope * idx;
		const seasonalComp = seasonal.length > 0 ? seasonal[idx % seasonal.length] : 1;
		const hwComp = hw.level.length > 0 ? hw.level[hw.level.length - 1] + hw.trend[hw.trend.length - 1] * i : 0;
		const pred = trendComp * .3 * seasonalComp + hwComp * .3 + smoothedVal * .2 + lastVal * .2;
		const noise = mae * (1 + i * .08) * (1 + volatility * 2);
		forecast.push({
			date: new Date(Date.now() + i * 864e5).toISOString().slice(0, 10),
			actual: null,
			predicted: Math.max(0, pred),
			upperBound: Math.max(0, pred + noise * 1.96),
			lowerBound: Math.max(0, pred - noise * 1.96)
		});
	}
	const avg = values.reduce((a, b) => a + b, 0) / values.length;
	return {
		forecast,
		trend: reg.slope > avg * .015 ? "up" : reg.slope < -avg * .015 ? "down" : "stable",
		confidence,
		nextValue: blended,
		seasonality: seasonal,
		volatility,
		anomalyProbability,
		regime: detectRegime(reg, values)
	};
}
function detectRecurringTransactions(transactions) {
	const merchantMap = /* @__PURE__ */ new Map();
	for (const t of transactions) {
		const key = t.merchant.toLowerCase().trim();
		if (!merchantMap.has(key)) merchantMap.set(key, {
			amounts: [],
			dates: [],
			count: 0
		});
		const entry = merchantMap.get(key);
		entry.amounts.push(Math.abs(t.amount));
		entry.dates.push(t.date);
		entry.count++;
	}
	const models = [];
	for (const [merchant, data] of merchantMap) {
		if (data.count < 2) continue;
		const amounts = data.amounts;
		const meanAmt = amounts.reduce((a, b) => a + b, 0) / amounts.length;
		const variance = amounts.reduce((a, b) => a + (b - meanAmt) ** 2, 0) / amounts.length;
		const stdAmt = Math.sqrt(variance);
		const dates = data.dates.map((d) => new Date(d).getTime()).sort((a, b) => a - b);
		const intervals = [];
		for (let i = 1; i < dates.length; i++) intervals.push((dates[i] - dates[i - 1]) / 864e5);
		const avgInterval = intervals.length > 0 ? intervals.reduce((a, b) => a + b, 0) / intervals.length : 0;
		const intervalStd = intervals.length > 0 ? Math.sqrt(intervals.reduce((a, b) => a + (b - avgInterval) ** 2, 0) / intervals.length) : 0;
		const cvAmount = meanAmt > 0 ? stdAmt / meanAmt : 99;
		const cvInterval = avgInterval > 0 ? intervalStd / avgInterval : 99;
		const isRecurring = cvAmount < .3 && cvInterval < .3 && avgInterval <= 32;
		const confidence = isRecurring ? Math.max(0, 1 - (cvAmount + cvInterval) / 2) : 0;
		models.push({
			merchant,
			category: classifyMerchant(merchant),
			avgAmount: meanAmt,
			stdAmount: stdAmt,
			frequency: avgInterval > 0 ? 30 / avgInterval : 0,
			lastDate: data.dates.sort()[data.dates.length - 1],
			confidence,
			isRecurring
		});
	}
	return models.sort((a, b) => b.confidence - a.confidence);
}
function predictCategorySpending(transactions) {
	const byCategory = {};
	for (const t of transactions) {
		const cat = classifyMerchant(t.merchant, t.description);
		if (!byCategory[cat]) byCategory[cat] = [];
		byCategory[cat].push(Math.abs(t.amount));
	}
	const insights = [];
	for (const [cat, amounts] of Object.entries(byCategory)) {
		const current = amounts.slice(-1)[0] ?? 0;
		const pred = predictNextValue(amounts, 1);
		const change = current > 0 ? (pred.nextValue - current) / current * 100 : 0;
		insights.push({
			category: cat,
			current,
			predicted: pred.nextValue,
			change,
			trend: pred.trend,
			volatility: pred.volatility,
			isAnomalous: pred.anomalyProbability > .6
		});
	}
	insights.sort((a, b) => b.predicted - a.predicted);
	const totalPredicted = insights.reduce((s, i) => s + i.predicted, 0);
	const anomalousCategories = insights.filter((i) => i.isAnomalous).map((i) => i.category);
	return {
		categoryInsights: insights,
		totalPredicted,
		topCategory: insights[0]?.category ?? "Other",
		anomalousCategories
	};
}
//#endregion
export { buildCategorySpend, buildMonthlyTimeSeries, classifyMerchant, detectRecurringTransactions, predictCategorySpending, predictNextValue };
