import { detectAnomaly, detectAnomaliesBatch, buildProfile, getProfile } from "../ml/anomaly-detector";
import type { UserBehaviorProfile } from "../ml/anomaly-detector";

export type FraudAlert = {
  id: string;
  transactionId: string;
  amount: number;
  merchant: string;
  category: string;
  date: string;
  score: number;
  reason: string;
  signals: { name: string; value: number; threshold: number; weight: number }[];
  status: "open" | "reviewed" | "dismissed" | "auto_dismissed";
  reviewedAt: string | null;
  reviewedBy: string | null;
  profileSnapshot?: Partial<UserBehaviorProfile>;
};

export type FraudStats = {
  totalScored: number;
  alerts: number;
  highRisk: number;
  mediumRisk: number;
  lowRisk: number;
  avgScore: number;
  topReason: string;
  dailyCount: number;
  weeklyTrend: "up" | "down" | "stable";
  profileAge: number;
  topSignals: { name: string; count: number; totalWeight: number }[];
};

let alertHistory = new Map<string, FraudAlert[]>();

export function getAlertHistory(userId: string): FraudAlert[] {
  return alertHistory.get(userId) ?? [];
}

export function clearAlertHistory(userId: string): void {
  alertHistory.set(userId, []);
}

export function scoreTransaction(
  userId: string,
  transaction: { id: string; amount: number; merchant: string; category?: string; date: string },
  allTransactions: { id: string; amount: number; merchant: string; category?: string; hour: number; date: string }[],
): FraudAlert {
  const hour = new Date(transaction.date).getHours();
  const dayOfWeek = new Date(transaction.date).getDay();

  const profile = getProfile(userId) ?? buildProfile(
    userId,
    allTransactions.filter((t) => t.id !== transaction.id).map((t) => ({
      amount: t.amount,
      merchant: t.merchant,
      category: t.category,
      hour: t.hour,
      date: t.date,
    })),
  );

  const anomaly = detectAnomaly(transaction.amount, transaction.merchant, hour, dayOfWeek, {
    userId,
    userTransactions: allTransactions.filter((t) => t.id !== transaction.id).map((t) => ({
      amount: t.amount,
      merchant: t.merchant,
      category: t.category,
      hour: t.hour,
      date: t.date,
    })),
    category: transaction.category,
  });

  const alert: FraudAlert = {
    id: `fraud-${transaction.id}`,
    transactionId: transaction.id,
    amount: transaction.amount,
    merchant: transaction.merchant,
    category: transaction.category ?? "Other",
    date: transaction.date,
    score: anomaly.score,
    reason: anomaly.reason,
    signals: anomaly.signals,
    status: anomaly.score > 0.4 ? "open" : anomaly.score > 0.2 ? "open" : "auto_dismissed",
    reviewedAt: null,
    reviewedBy: null,
    profileSnapshot: {
      avgAmount: profile.avgAmount,
      stdAmount: profile.stdAmount,
      avgHour: profile.avgHour,
      transactionCount: profile.transactionCount,
    },
  };

  const history = alertHistory.get(userId) ?? [];
  history.push(alert);
  alertHistory.set(userId, history);

  return alert;
}

export function analyzeFraudBatch(
  userId: string,
  transactions: { id?: string; amount: number; merchant: string; category?: string; hour: number; date: string }[],
): FraudAlert[] {
  const withIds = transactions.map((t, i) => ({
    ...t,
    id: t.id ?? `tx-${i}-${Date.now()}`,
  }));
  const profile = buildProfile(
    userId,
    withIds.map((t) => ({ amount: t.amount, merchant: t.merchant, category: t.category, hour: t.hour, date: t.date })),
  );
  const anomalies = detectAnomaliesBatch(
    userId,
    withIds.map((t) => ({ amount: t.amount, merchant: t.merchant, category: t.category, hour: t.hour, date: t.date })),
  );
  const alerts: FraudAlert[] = withIds.map((t, i) => {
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
      status: a.score > 0.4 ? "open" : a.score > 0.2 ? "open" : "auto_dismissed",
      reviewedAt: null,
      reviewedBy: null,
      profileSnapshot: {
        avgAmount: profile.avgAmount,
        stdAmount: profile.stdAmount,
        transactionCount: profile.transactionCount,
      },
    };
  });
  alertHistory.set(userId, alerts);
  return alerts;
}

export function dismissAlert(userId: string, alertId: string): void {
  const history = alertHistory.get(userId) ?? [];
  const updated = history.map((a) => a.id === alertId ? { ...a, status: "dismissed" as const, reviewedAt: new Date().toISOString() } : a);
  alertHistory.set(userId, updated);
}

export function getFraudStats(alerts: FraudAlert[]): FraudStats {
  const openAlerts = alerts.filter((a) => a.status === "open");
  const today = new Date().toDateString();
  const todayAlerts = openAlerts.filter((a) => new Date(a.date).toDateString() === today);
  const recentAlerts = openAlerts.filter((a) => Date.now() - new Date(a.date).getTime() < 604800000);
  const olderAlerts = openAlerts.filter((a) => {
    const d = Date.now() - new Date(a.date).getTime();
    return d >= 604800000 && d < 1209600000;
  });
  const rc = recentAlerts.length;
  const oc = olderAlerts.length;
  const weeklyTrend: "up" | "down" | "stable" = rc > oc * 1.2 ? "up" : rc < oc * 0.8 ? "down" : "stable";
  const topSignals: Record<string, { count: number; totalWeight: number }> = {};
  for (const a of openAlerts) {
    for (const sig of a.signals) {
      if (sig.value > sig.threshold) {
        if (!topSignals[sig.name]) topSignals[sig.name] = { count: 0, totalWeight: 0 };
        topSignals[sig.name].count++;
        topSignals[sig.name].totalWeight += sig.weight;
      }
    }
  }
  const topSignalsArr = Object.entries(topSignals)
    .map(([name, data]) => ({ name, count: data.count, totalWeight: data.totalWeight }))
    .sort((a, b) => b.count - a.count);
  const avgScore = openAlerts.length > 0 ? openAlerts.reduce((a, b) => a + b.score, 0) / openAlerts.length : 0;
  const reasons = openAlerts.map((a) => a.reason.split(";")[0].trim());
  const reasonCounts = reasons.reduce((acc, r) => { acc[r] = (acc[r] ?? 0) + 1; return acc; }, {} as Record<string, number>);
  const topReason = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "None";
  const profileAges = alerts.filter((a) => a.profileSnapshot?.transactionCount).map((a) => a.profileSnapshot!.transactionCount!);
  const profileAge = profileAges.length > 0 ? Math.max(...profileAges) : 0;
  return {
    totalScored: alerts.length,
    alerts: openAlerts.length,
    highRisk: openAlerts.filter((a) => a.score > 0.7).length,
    mediumRisk: openAlerts.filter((a) => a.score > 0.4 && a.score <= 0.7).length,
    lowRisk: openAlerts.filter((a) => a.score <= 0.4).length,
    avgScore,
    topReason,
    dailyCount: todayAlerts.length,
    weeklyTrend,
    profileAge,
    topSignals: topSignalsArr,
  };
}
