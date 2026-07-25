export type ForecastPoint = {
  date: string;
  actual: number | null;
  predicted: number | null;
  upperBound: number | null;
  lowerBound: number | null;
};

export type PredictionResult = {
  forecast: ForecastPoint[];
  trend: "up" | "down" | "stable";
  confidence: number;
  nextValue: number;
  seasonality: number[];
  volatility: number;
  anomalyProbability: number;
  regime: "bullish" | "bearish" | "neutral";
  categoryPredictions?: Record<string, number>;
};

export type CategoryInsight = {
  category: string;
  current: number;
  predicted: number;
  change: number;
  trend: "up" | "down" | "stable";
  volatility: number;
  isAnomalous: boolean;
};

export type TransactionModel = {
  merchant: string;
  category: string;
  avgAmount: number;
  stdAmount: number;
  frequency: number;
  lastDate: string;
  confidence: number;
  isRecurring: boolean;
};

const CATEGORY_PATTERNS: [RegExp, string][] = [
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
  [/entertainment|movie|cinema|theater|concert|event|ticket|amusement|park|zoo|museum|arcade|bowling|mini.golf|escape.room/i, "Entertainment"],
];

export function classifyMerchant(merchant: string, description = ""): string {
  const text = `${merchant} ${description}`.toLowerCase();
  for (const [pattern, category] of CATEGORY_PATTERNS) {
    if (pattern.test(text)) return category;
  }
  return "Other";
}

export function buildCategorySpend(
  transactions: { amount: number; merchant: string; description?: string; date: string }[],
): Record<string, number> {
  const byCategory: Record<string, number> = {};
  for (const t of transactions) {
    const cat = classifyMerchant(t.merchant, t.description);
    const amount = Math.abs(t.amount);
    byCategory[cat] = (byCategory[cat] ?? 0) + amount;
  }
  return byCategory;
}

export function buildDailyTimeSeries(
  transactions: { amount: number; date: string }[],
  days = 90,
): number[] {
  const now = Date.now();
  const msPerDay = 86400000;
  const series: number[] = [];
  for (let d = days - 1; d >= 0; d--) {
    const start = now - d * msPerDay;
    const end = start + msPerDay;
    const total = transactions
      .filter((t) => {
        const ts = new Date(t.date).getTime();
        return ts >= start && ts < end;
      })
      .reduce((s, t) => s + Math.abs(t.amount), 0);
    series.push(total);
  }
  return series;
}

export function buildMonthlyTimeSeries(
  transactions: { amount: number; date: string }[],
  months = 12,
): { month: string; income: number; expense: number; net: number }[] {
  const series: { month: string; income: number; expense: number; net: number }[] = [];
  const now = new Date();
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
    series.push({ month: monthStr, income, expense, net: income - expense });
  }
  return series;
}

export function linearRegression(values: number[]): { slope: number; intercept: number; r2: number } {
  const n = values.length;
  if (n < 2) return { slope: 0, intercept: values[0] ?? 0, r2: 0 };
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
  const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;
  return { slope, intercept, r2 };
}

export function exponentialSmoothing(values: number[], alpha = 0.3): number[] {
  if (values.length === 0) return [];
  const result: number[] = [values[0]];
  for (let i = 1; i < values.length; i++) {
    result.push(alpha * values[i] + (1 - alpha) * result[i - 1]);
  }
  return result;
}

export function holtWinters(values: number[], alpha = 0.3, beta = 0.1, gamma = 0.1, period = 7): { level: number[]; trend: number[]; seasonal: number[] } {
  if (values.length < period + 2) {
    const level = exponentialSmoothing(values, alpha);
    return { level, trend: [], seasonal: [] };
  }
  const seasonal: number[] = [];
  for (let i = 0; i < period; i++) {
    let sum = 0, count = 0;
    for (let j = i; j < values.length; j += period) { sum += values[j]; count++; }
    seasonal.push(count > 0 ? sum / count : 0);
  }
  const seasonMean = seasonal.reduce((a, b) => a + b, 0) / period;
  const initSeasonal = seasonal.map((s) => seasonMean > 0 ? s / seasonMean : 1);
  let level = values[0] / (initSeasonal[0] || 1);
  let trend = values.length > 1 ? (values[1] / (initSeasonal[1] || 1) - level) * 0.5 : 0;
  const levelOut: number[] = [level];
  const trendOut: number[] = [trend];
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
  return { level: levelOut, trend: trendOut, seasonal: seasonalOut.slice(0, period) };
}

export function detectSeasonality(values: number[], period = 7): number[] {
  if (values.length < period * 2) return [];
  const seasonal: number[] = [];
  for (let i = 0; i < period; i++) {
    let sum = 0, count = 0;
    for (let j = i; j < values.length; j += period) { sum += values[j]; count++; }
    seasonal.push(count > 0 ? sum / count : 0);
  }
  const mean = seasonal.reduce((a, b) => a + b, 0) / seasonal.length;
  return seasonal.map((s) => (mean === 0 ? 0 : s / mean));
}

export function computeVolatility(values: number[]): number {
  if (values.length < 4) return 0;
  const returns: number[] = [];
  for (let i = 1; i < values.length; i++) {
    if (values[i - 1] > 0) returns.push((values[i] - values[i - 1]) / values[i - 1]);
  }
  if (returns.length === 0) return 0;
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / returns.length;
  return Math.sqrt(variance);
}

function detectRegime(reg: { slope: number; r2: number }, values: number[]): "bullish" | "bearish" | "neutral" {
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  if (reg.r2 > 0.4) {
    if (reg.slope > avg * 0.01) return "bullish";
    if (reg.slope < -avg * 0.01) return "bearish";
  }
  return "neutral";
}

export function predictNextValue(values: number[], periods = 7): PredictionResult {
  if (values.length < 2) {
    const v = values[0] ?? 0;
    return {
      forecast: Array.from({ length: periods }, (_, i) => ({
        date: new Date(Date.now() + i * 86400000).toISOString().slice(0, 10),
        actual: null, predicted: v, upperBound: v * 1.1, lowerBound: v * 0.9,
      })),
      trend: "stable", confidence: 0, nextValue: v, seasonality: [], volatility: 0, anomalyProbability: 0, regime: "neutral",
    };
  }
  const smoothed = exponentialSmoothing(values);
  const reg = linearRegression(values);
  const seasonal = detectSeasonality(values, 7);
  const hw = holtWinters(values, 0.3, 0.1, 0.1, 7);
  const volatility = computeVolatility(values);
  const lastVal = values[values.length - 1];
  const smoothedVal = smoothed[smoothed.length - 1];
  const regVal = reg.intercept + reg.slope * (values.length - 1);
  const hwVal = hw.level.length > 0 ? hw.level[hw.level.length - 1] + (hw.trend.length > 0 ? hw.trend[hw.trend.length - 1] : 0) : smoothedVal;
  const blended = smoothedVal * 0.25 + regVal * 0.25 + hwVal * 0.3 + lastVal * 0.2;
  const confidence = Math.min(0.95, Math.max(0.1, reg.r2 * 0.4 + 0.3 + Math.max(0, 1 - volatility) * 0.2));
  const residuals = values.map((v, i) => Math.abs(v - (reg.intercept + reg.slope * i)));
  const mae = residuals.reduce((a, b) => a + b, 0) / values.length;
  const maxResidual = Math.max(...residuals);
  const anomalyProbability = Math.min(1, maxResidual / (mae * 3 || 1));
  const forecast: ForecastPoint[] = [];
  for (let i = 1; i <= periods; i++) {
    const idx = values.length - 1 + i;
    const trendComp = reg.intercept + reg.slope * idx;
    const seasonalComp = seasonal.length > 0 ? seasonal[idx % seasonal.length] : 1;
    const hwComp = hw.level.length > 0 ? hw.level[hw.level.length - 1] + hw.trend[hw.trend.length - 1] * i : 0;
    const pred = trendComp * 0.3 * seasonalComp + hwComp * 0.3 + smoothedVal * 0.2 + lastVal * 0.2;
    const noise = mae * (1 + i * 0.08) * (1 + volatility * 2);
    forecast.push({
      date: new Date(Date.now() + i * 86400000).toISOString().slice(0, 10),
      actual: null,
      predicted: Math.max(0, pred),
      upperBound: Math.max(0, pred + noise * 1.96),
      lowerBound: Math.max(0, pred - noise * 1.96),
    });
  }
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const trend: "up" | "down" | "stable" =
    reg.slope > avg * 0.015 ? "up" : reg.slope < -avg * 0.015 ? "down" : "stable";
  return {
    forecast, trend, confidence, nextValue: blended, seasonality: seasonal,
    volatility, anomalyProbability, regime: detectRegime(reg, values),
  };
}

export function detectRecurringTransactions(
  transactions: { merchant: string; amount: number; date: string }[],
): TransactionModel[] {
  const merchantMap = new Map<string, { amounts: number[]; dates: string[]; count: number }>();
  for (const t of transactions) {
    const key = t.merchant.toLowerCase().trim();
    if (!merchantMap.has(key)) merchantMap.set(key, { amounts: [], dates: [], count: 0 });
    const entry = merchantMap.get(key)!;
    entry.amounts.push(Math.abs(t.amount));
    entry.dates.push(t.date);
    entry.count++;
  }
  const models: TransactionModel[] = [];
  for (const [merchant, data] of merchantMap) {
    if (data.count < 2) continue;
    const amounts = data.amounts;
    const meanAmt = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const variance = amounts.reduce((a, b) => a + (b - meanAmt) ** 2, 0) / amounts.length;
    const stdAmt = Math.sqrt(variance);
    const dates = data.dates.map((d) => new Date(d).getTime()).sort((a, b) => a - b);
    const intervals: number[] = [];
    for (let i = 1; i < dates.length; i++) intervals.push((dates[i] - dates[i - 1]) / 86400000);
    const avgInterval = intervals.length > 0 ? intervals.reduce((a, b) => a + b, 0) / intervals.length : 0;
    const intervalStd = intervals.length > 0 ? Math.sqrt(intervals.reduce((a, b) => a + (b - avgInterval) ** 2, 0) / intervals.length) : 0;
    const cvAmount = meanAmt > 0 ? stdAmt / meanAmt : 99;
    const cvInterval = avgInterval > 0 ? intervalStd / avgInterval : 99;
    const isRecurring = cvAmount < 0.3 && cvInterval < 0.3 && avgInterval <= 32;
    const confidence = isRecurring ? Math.max(0, 1 - (cvAmount + cvInterval) / 2) : 0;
    models.push({
      merchant,
      category: classifyMerchant(merchant),
      avgAmount: meanAmt,
      stdAmount: stdAmt,
      frequency: avgInterval > 0 ? 30 / avgInterval : 0,
      lastDate: data.dates.sort()[data.dates.length - 1],
      confidence,
      isRecurring,
    });
  }
  return models.sort((a, b) => b.confidence - a.confidence);
}

export function predictCategorySpending(
  transactions: { amount: number; merchant: string; description?: string; date: string }[],
): {
  categoryInsights: CategoryInsight[];
  totalPredicted: number;
  topCategory: string;
  anomalousCategories: string[];
} {
  const byCategory: Record<string, number[]> = {};
  for (const t of transactions) {
    const cat = classifyMerchant(t.merchant, t.description);
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(Math.abs(t.amount));
  }
  const insights: CategoryInsight[] = [];
  for (const [cat, amounts] of Object.entries(byCategory)) {
    const current = amounts.slice(-1)[0] ?? 0;
    const pred = predictNextValue(amounts, 1);
    const change = current > 0 ? ((pred.nextValue - current) / current) * 100 : 0;
    insights.push({
      category: cat,
      current,
      predicted: pred.nextValue,
      change,
      trend: pred.trend,
      volatility: pred.volatility,
      isAnomalous: pred.anomalyProbability > 0.6,
    });
  }
  insights.sort((a, b) => b.predicted - a.predicted);
  const totalPredicted = insights.reduce((s, i) => s + i.predicted, 0);
  const anomalousCategories = insights.filter((i) => i.isAnomalous).map((i) => i.category);
  return {
    categoryInsights: insights,
    totalPredicted,
    topCategory: insights[0]?.category ?? "Other",
    anomalousCategories,
  };
}
