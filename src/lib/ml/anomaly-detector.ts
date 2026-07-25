export type AnomalyResult = {
  isAnomaly: boolean;
  score: number;
  reason: string;
  signals: { name: string; value: number; threshold: number; weight: number }[];
};

export type UserBehaviorProfile = {
  userId: string;
  avgAmount: number;
  stdAmount: number;
  avgHour: number;
  stdHour: number;
  knownMerchants: string[];
  merchantFrequency: Record<string, number>;
  categorySplit: Record<string, number>;
  weeklyAvgTotal: number;
  monthlyAvgTotal: number;
  dailyCountAvg: number;
  weekendRatio: number;
  transactionCount: number;
  lastUpdated: string;
};

const userProfiles = new Map<string, UserBehaviorProfile>();

export function buildProfile(
  userId: string,
  transactions: { amount: number; merchant: string; category?: string; hour: number; date: string }[],
): UserBehaviorProfile {
  const amounts = transactions.map((t) => Math.abs(t.amount));
  const hours = transactions.map((t) => t.hour);
  const avgAmount = amounts.reduce((a, b) => a + b, 0) / (amounts.length || 1);
  const stdAmount = Math.sqrt(amounts.reduce((a, b) => a + (b - avgAmount) ** 2, 0) / (amounts.length || 1));
  const avgHour = hours.reduce((a, b) => a + b, 0) / (hours.length || 1);
  const stdHour = Math.sqrt(hours.reduce((a, b) => a + (b - avgHour) ** 2, 0) / (hours.length || 1));
  const knownMerchants = [...new Set(transactions.map((t) => t.merchant.toLowerCase()))];
  const merchantFrequency: Record<string, number> = {};
  for (const t of transactions) {
    const key = t.merchant.toLowerCase();
    merchantFrequency[key] = (merchantFrequency[key] ?? 0) + 1;
  }
  const categorySplit: Record<string, number> = {};
  for (const t of transactions) {
    const cat = t.category ?? "Other";
    categorySplit[cat] = (categorySplit[cat] ?? 0) + Math.abs(t.amount);
  }
  const now = Date.now();
  const weekMs = 604800000;
  const monthMs = 2592000000;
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
  const weekendRatio = transactions.length > 0 ? weekendTxns.length / transactions.length : 0;
  const profile: UserBehaviorProfile = {
    userId, avgAmount, stdAmount, avgHour, stdHour,
    knownMerchants, merchantFrequency, categorySplit,
    weeklyAvgTotal, monthlyAvgTotal, dailyCountAvg,
    weekendRatio, transactionCount: transactions.length,
    lastUpdated: new Date().toISOString(),
  };
  userProfiles.set(userId, profile);
  return profile;
}

export function getProfile(userId: string): UserBehaviorProfile | undefined {
  return userProfiles.get(userId);
}

function adaptiveThreshold(profile: UserBehaviorProfile): number {
  if (profile.transactionCount < 10) return 0.25;
  if (profile.transactionCount < 50) return 0.3;
  if (profile.transactionCount < 200) return 0.35;
  return 0.4;
}

export function detectAnomaly(
  amount: number,
  merchant: string,
  hour: number,
  dayOfWeek: number,
  context: {
    userId: string;
    userTransactions: { amount: number; merchant: string; category?: string; hour: number; date: string }[];
    knownMerchants?: string[];
    category?: string;
  },
): AnomalyResult {
  const profile = getProfile(context.userId) ?? buildProfile(context.userId, context.userTransactions);
  const amounts = context.userTransactions.map((t) => Math.abs(t.amount));
  const meanAmount = amounts.length > 0 ? amounts.reduce((a, b) => a + b, 0) / amounts.length : 0;
  const stdAmount = amounts.length > 1 ? Math.sqrt(amounts.reduce((a, b) => a + (b - meanAmount) ** 2, 0) / amounts.length) : 0;
  const absAmount = Math.abs(amount);
  const zScore = stdAmount > 0 ? (absAmount - meanAmount) / stdAmount : 0;
  const isNewMerchant = !(context.knownMerchants ?? profile.knownMerchants).includes(merchant.toLowerCase());
  const hourZ = profile.stdHour > 0 ? Math.abs(hour - profile.avgHour) / profile.stdHour : 0;
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const weekendAnomaly = isWeekend && profile.weekendRatio < 0.1 && absAmount > profile.avgAmount * 1.5;
  const amountRatio = meanAmount > 0 ? absAmount / meanAmount : 1;
  const merchantTxCount = profile.merchantFrequency[merchant.toLowerCase()] ?? 0;
  const isRareMerchant = merchantTxCount > 0 && merchantTxCount < 3;
  const signals: { name: string; value: number; threshold: number; weight: number }[] = [];
  const weight = adaptiveThreshold(profile);

  const amountSignal = { name: "amount_zscore", value: Math.abs(zScore), threshold: 2.5, weight: 0.25 };
  signals.push(amountSignal);
  const newMerchantSignal = { name: "new_merchant", value: isNewMerchant ? 1 : 0, threshold: 0.5, weight: 0.20 };
  signals.push(newMerchantSignal);
  const hourSignal = { name: "hour_anomaly", value: hourZ, threshold: 2.0, weight: 0.10 };
  signals.push(hourSignal);
  const highAmountSignal = { name: "high_amount_ratio", value: Math.max(0, amountRatio - 1.5), threshold: 0.5, weight: 0.15 };
  signals.push(highAmountSignal);
  const rareMerchantSignal = { name: "rare_merchant", value: isRareMerchant ? 1 : 0, threshold: 0.5, weight: 0.10 };
  signals.push(rareMerchantSignal);
  const weekendSignal = { name: "weekend_unusual", value: weekendAnomaly ? 1 : 0, threshold: 0.5, weight: 0.05 };
  signals.push(weekendSignal);
  const velocitySignal = { name: "velocity", value: profile.weeklyAvgTotal > 0 ? Math.max(0, (absAmount / profile.weeklyAvgTotal) - 0.3) : 0, threshold: 0.2, weight: 0.10 };
  signals.push(velocitySignal);
  const categorySignal = { name: "category_deviation", value: 0, threshold: 0.5, weight: 0.05 };
  if (context.category && profile.categorySplit[context.category]) {
    const catAvg = profile.categorySplit[context.category] / Math.max(1, profile.transactionCount * 0.1);
    categorySignal.value = absAmount > catAvg * 3 ? 1 : 0;
  }
  signals.push(categorySignal);

  let totalScore = 0;
  for (const sig of signals) {
    if (sig.value > sig.threshold) {
      totalScore += sig.weight * Math.min(1, sig.value / sig.threshold);
    }
  }
  totalScore = Math.min(1, totalScore);

  const reasons: string[] = [];
  if (Math.abs(zScore) > 2.5) reasons.push(`Amount $${absAmount.toFixed(2)} is ${Math.abs(zScore).toFixed(1)}σ from your mean of $${meanAmount.toFixed(2)}`);
  if (isNewMerchant) reasons.push(`First transaction with "${merchant}"`);
  if (hourZ > 2) reasons.push(`Transaction at ${hour}:00 is unusual for you (typically active around ${Math.round(profile.avgHour)}:00)`);
  if (amountRatio > 2) reasons.push(`Amount is ${(amountRatio * 100).toFixed(0)}% of your typical transaction`);
  if (isRareMerchant) reasons.push(`Only ${merchantTxCount} prior transaction(s) with this merchant`);
  if (weekendAnomaly) reasons.push(`Large weekend transaction differs from your weekday pattern`);
  if (velocitySignal.value > velocitySignal.threshold) reasons.push(`This transaction is ${((absAmount / profile.weeklyAvgTotal) * 100).toFixed(0)}% of your weekly average`);

  return {
    isAnomaly: totalScore > weight,
    score: totalScore,
    reason: reasons.length > 0 ? reasons.join("; ") : "Normal transaction",
    signals,
  };
}

export function detectAnomaliesBatch(
  userId: string,
  transactions: { amount: number; merchant: string; category?: string; hour: number; date: string }[],
): (AnomalyResult & { transaction: typeof transactions[0] })[] {
  buildProfile(userId, transactions);
  return transactions.map((t) => {
    const otherTxns = transactions.filter((x) => x !== t);
    const result = detectAnomaly(t.amount, t.merchant, t.hour, new Date(t.date).getDay(), {
      userId,
      userTransactions: otherTxns,
      category: t.category,
    });
    return { ...result, transaction: t };
  });
}
