// Populates the bank with realistic transaction history using the bank's own
// Transactions API (POST /accounts/{id}/transactions).
//
// This is not local mock data: every record is created at the bank and then read
// back through GET like any other transaction. It exists because the sandbox
// account starts with almost no history, which leaves the spending, monthly-trend
// and cash-flow views empty.
//
// Server-side only.

import { getAccessToken, getCredentials } from "./banking/token-store";

const MONTH = 30 * 86_400_000;

type Spec = {
  merchant: string;
  info: string;
  mcc: string;
  min: number;
  max: number;
  /** Times per month. 1 = monthly, 4 = weekly. */
  perMonth: number;
  credit?: boolean;
};

// Recurring shapes that make the analytics meaningful: a salary to measure income
// against, rent and bills as fixed costs, subscriptions for detection, and
// day-to-day spend for category breakdowns.
const SPECS: Spec[] = [
  { merchant: "Northwind Payroll", info: "Salary payment", mcc: "6011", min: 3100, max: 3400, perMonth: 1, credit: true },
  { merchant: "Oakfield Lettings", info: "Monthly rent transfer", mcc: "6513", min: 1150, max: 1150, perMonth: 1 },
  { merchant: "Tesco Express", info: "Grocery shopping", mcc: "5411", min: 22, max: 78, perMonth: 5 },
  { merchant: "Sainsbury's Local", info: "Grocery shopping", mcc: "5411", min: 14, max: 52, perMonth: 3 },
  { merchant: "Pret A Manger", info: "Restaurant payment", mcc: "5812", min: 6, max: 19, perMonth: 6 },
  { merchant: "Deliveroo", info: "Restaurant payment", mcc: "5812", min: 18, max: 46, perMonth: 3 },
  { merchant: "Shell Garage", info: "Fuel purchase", mcc: "5541", min: 42, max: 88, perMonth: 2 },
  { merchant: "Netflix", info: "Online subscription", mcc: "4899", min: 15.99, max: 15.99, perMonth: 1 },
  { merchant: "Spotify", info: "Online subscription", mcc: "4899", min: 11.99, max: 11.99, perMonth: 1 },
  { merchant: "Amazon", info: "Online order", mcc: "5942", min: 12, max: 130, perMonth: 3 },
  { merchant: "British Gas", info: "Paid the gas bill", mcc: "4900", min: 68, max: 124, perMonth: 1 },
  { merchant: "Thames Water", info: "Utility bill payment", mcc: "4900", min: 32, max: 38, perMonth: 1 },
  { merchant: "Boots Pharmacy", info: "Pharmacy purchase", mcc: "5912", min: 8, max: 42, perMonth: 1 },
  { merchant: "Trainline", info: "Train travel", mcc: "4112", min: 12, max: 96, perMonth: 2 },
  { merchant: "Vue Cinema", info: "Cinema tickets", mcc: "7832", min: 14, max: 38, perMonth: 1 },
];

// Deliberate outliers so fraud detection has real signal to find: a large
// late-night charge at a brand-new merchant, and a duplicate pair.
const ANOMALIES: { merchant: string; info: string; amount: number; hour: number; daysAgo: number; duplicate?: boolean }[] = [
  { merchant: "LuxeCrypto Ltd", info: "Card payment", amount: 2480, hour: 3, daysAgo: 4 },
  { merchant: "Global Digital Store", info: "Card payment", amount: 615.4, hour: 2, daysAgo: 11 },
  { merchant: "Tesco Express", info: "Grocery shopping", amount: 61, hour: 14, daysAgo: 6, duplicate: true },
];

/** Deterministic PRNG so a re-run produces the same history, not a new random one. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

type Planned = {
  merchant: string;
  info: string;
  mcc: string;
  amount: number;
  credit: boolean;
  date: Date;
};

export function planTransactions(months = 6, seed = 20260725): Planned[] {
  const rand = rng(seed);
  const now = Date.now();
  const out: Planned[] = [];

  for (const spec of SPECS) {
    const count = Math.round(spec.perMonth * months);
    for (let i = 0; i < count; i++) {
      // Spread evenly back through the window, jittered inside each slot.
      const slot = (i + rand()) / count;
      const at = new Date(now - slot * months * MONTH);
      // Recurring items land on a stable day-of-month; everyday spend does not.
      if (spec.perMonth <= 1) at.setUTCDate(spec.credit ? 28 : 2);
      at.setUTCHours(8 + Math.floor(rand() * 12), Math.floor(rand() * 60), 0, 0);

      // Pinning to a day-of-month can land past today in the current month; a bank
      // never has tomorrow's transactions, and a future date skews every trend.
      if (at.getTime() > now) at.setUTCMonth(at.getUTCMonth() - 1);

      const amount = spec.min === spec.max
        ? spec.min
        : Math.round((spec.min + rand() * (spec.max - spec.min)) * 100) / 100;

      out.push({
        merchant: spec.merchant,
        info: spec.info,
        mcc: spec.mcc,
        amount,
        credit: spec.credit === true,
        date: at,
      });
    }
  }

  for (const a of ANOMALIES) {
    const at = new Date(now - a.daysAgo * 86_400_000);
    at.setUTCHours(a.hour, 30, 0, 0);
    out.push({ merchant: a.merchant, info: a.info, mcc: "5999", amount: a.amount, credit: false, date: at });
    if (a.duplicate) {
      const twin = new Date(at.getTime() + 9 * 60_000); // 9 minutes later
      out.push({ merchant: a.merchant, info: a.info, mcc: "5999", amount: a.amount, credit: false, date: twin });
    }
  }

  return out.sort((x, y) => x.date.getTime() - y.date.getTime());
}

function body(p: Planned, ref: string): string {
  const iso = p.date.toISOString();
  return JSON.stringify({
    TransactionReference: ref,
    Amount: { Amount: p.amount.toFixed(2), Currency: "GBP" },
    CreditDebitIndicator: p.credit ? "Credit" : "Debit",
    Status: "BOOK",
    BookingDateTime: iso,
    ValueDateTime: iso,
    TransactionInformation: p.info,
    BankTransactionCode: { Code: "IssuedCreditTransfer", SubCode: "AutomaticTransfer" },
    ProprietaryBankTransactionCode: { Code: "Transfer", Issuer: "CoreBank" },
    Balance: { Amount: { Amount: "0.00", Currency: "GBP" }, CreditDebitIndicator: "Credit", Type: "ITBD" },
    MerchantDetails: { MerchantName: p.merchant, MerchantCategoryCode: p.mcc },
  });
}

export type SeedResult = { posted: number; failed: number; accountId: string; errors: string[] };

/**
 * POSTs the planned history to one account, 8 requests at a time.
 * Returns counts rather than throwing, so a few rejected rows don't lose the rest.
 */
export async function seedTransactions(accountId: string, months = 6, onProgress?: (done: number, total: number) => void): Promise<SeedResult> {
  const { domain } = getCredentials();
  const url = `https://core-api.${domain}/api/obie-aisp/v4.0/accounts/${accountId}/transactions`;
  const plan = planTransactions(months);
  const errors: string[] = [];
  let posted = 0;
  let failed = 0;

  const CONCURRENCY = 8;
  for (let i = 0; i < plan.length; i += CONCURRENCY) {
    const batch = plan.slice(i, i + CONCURRENCY);
    // Token is fetched per batch so a long seed can't run past the 300 s expiry.
    const token = await getAccessToken();
    await Promise.all(
      batch.map(async (p, j) => {
        const ref = `Ref FINOS${String(i + j).padStart(8, "0")}`;
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              Accept: "application/json, text/plain, */*",
            },
            body: body(p, ref),
            signal: AbortSignal.timeout(20_000),
          });
          if (!res.ok) {
            failed++;
            if (errors.length < 5) errors.push(`${res.status}: ${(await res.text().catch(() => "")).slice(0, 120)}`);
            return;
          }
          posted++;
        } catch (e) {
          failed++;
          if (errors.length < 5) errors.push((e as Error).message);
        }
      }),
    );
    onProgress?.(Math.min(i + CONCURRENCY, plan.length), plan.length);
  }

  return { posted, failed, accountId, errors };
}
