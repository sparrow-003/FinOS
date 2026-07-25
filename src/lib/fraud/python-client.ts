// Bridge to the Python fraud engine (py/fraud_service.py).
// Server-side only — called from ml.functions.ts, which falls back to the
// TypeScript detector when the service isn't running.
//
//   npm run fraud    # start the engine
//
import type { FraudAlert, FraudStats } from "./fraud-detector";

const BASE = process.env.FRAUD_SERVICE_URL ?? "http://127.0.0.1:8787";

export type ScoreResponse = {
  alerts: FraudAlert[];
  stats: FraudStats;
  engine: "python";
  profile: Record<string, unknown>;
};

export type ScoreInput = {
  id?: string;
  amount: number;
  merchant: string;
  category?: string;
  hour: number;
  date: string;
};

async function post<T>(path: string, body: unknown, timeoutMs = 10_000): Promise<T> {
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`fraud engine ${res.status}: ${await res.text().catch(() => "")}`);
  return (await res.json()) as T;
}

export function scoreBatchPy(userId: string, transactions: ScoreInput[]) {
  return post<ScoreResponse>("/score", { userId, transactions });
}

export function reviewAlertPy(userId: string, alertId: string, status: "reviewed" | "dismissed" | "open") {
  return post<{ ok: boolean; alert: FraudAlert | null }>("/review", { userId, alertId, status });
}

export async function fraudEngineHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}
