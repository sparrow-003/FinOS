// Live OBIE bank data → the shapes the app's pages already render.
//
// One snapshot call replaces the per-page mock fallbacks: accounts, balances and
// transactions for every account, fetched in parallel, then risk-scored by the
// Python fraud engine so Fraud Detection and the dashboard agree.
//
// Server-side only (needs the bank credentials + token store).

import { getAccessToken, getCredentials } from "./banking/token-store";
import type { Account, Transaction, Category, AccountType } from "./finos-data";

const COLORS = [
  "hsl(199 100% 40%)", "hsl(160 84% 39%)", "hsl(36 100% 57%)",
  "hsl(340 82% 52%)", "hsl(268 83% 58%)", "hsl(48 96% 50%)",
  "hsl(215 89% 47%)",
];

function apiBase(): string {
  return `https://core-api.${getCredentials().domain}/api/obie-aisp/v4.0`;
}

async function get<T>(path: string, timeoutMs = 20_000): Promise<T> {
  const token = await getAccessToken();
  const res = await fetch(`${apiBase()}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json, text/plain, */*" },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`OBIE ${res.status} on ${path}: ${(await res.text().catch(() => "")).slice(0, 200)}`);
  return (await res.json()) as T;
}

// --- OBIE payload shapes (only the fields we read) -------------------------

type RawAccount = {
  AccountId: string;
  Currency?: string;
  AccountCategory?: string;
  AccountTypeCode?: string;
  Nickname?: string;
  Description?: string;
  Status?: string;
  OpeningDate?: string;
  Account?: { Identification?: string; Name?: string; SecondaryIdentification?: string }[];
  Servicer?: { Name?: string };
};

type RawBalance = {
  AccountId: string;
  CreditDebitIndicator?: "Credit" | "Debit";
  Type?: string;
  DateTime?: string;
  Amount?: { Amount?: string; Currency?: string };
  TotalValue?: { Amount?: string; Currency?: string };
  CreditLine?: { Type?: string; Amount?: { Amount?: string } }[];
};

type Pagination = { total?: number; pageIndex?: number; pageSize?: number };

type RawTransaction = {
  TransactionId: string;
  AccountId: string;
  TransactionReference?: string;
  CreditDebitIndicator?: "Credit" | "Debit";
  Status?: string;
  BookingDateTime?: string;
  ValueDateTime?: string;
  TransactionInformation?: string;
  Amount?: { Amount?: string; Currency?: string };
  MerchantDetails?: { MerchantName?: string; MerchantCategoryCode?: string };
  ProprietaryBankTransactionCode?: { Code?: string };
  BankTransactionCode?: { Code?: string; SubCode?: string };
  CardInstrument?: { CardSchemeName?: string };
};

// --- mapping ---------------------------------------------------------------

/** OBIE gives AccountTypeCode + a human Nickname; both carry type information. */
export function inferAccountType(raw: RawAccount): AccountType {
  const code = (raw.AccountTypeCode ?? "").toUpperCase();
  if (code === "SVGS") return "savings";
  if (code === "CARD" || code === "CRED" || code === "CCRD") return "credit";
  if (code === "LOAN" || code === "LOAN_ACC") return "loan";
  if (code === "INVE" || code === "SCUR") return "investment";

  const hint = `${raw.Nickname ?? ""} ${raw.Description ?? ""}`.toLowerCase();
  if (/(saving|rainy day|emergency|holiday fund|nest egg|isa)/.test(hint)) return "savings";
  if (/(credit|card)/.test(hint)) return "credit";
  if (/(loan|mortgage|finance)/.test(hint)) return "loan";
  if (/(invest|portfolio|stocks|shares)/.test(hint)) return "investment";
  return "checking";
}

const CATEGORY_RULES: [RegExp, Category][] = [
  [/(grocer|supermarket|tesco|sainsbur|asda|aldi|lidl|morrison|waitrose|food shop)/, "groceries"],
  [/(restaurant|dining|cafe|coffee|starbucks|costa|pizza|takeaway|deliveroo|uber eats|mcdonald|burger|kfc|nando)/, "dining"],
  [/(fuel|petrol|gas station|shell|bp |esso|texaco|diesel)/, "fuel"],
  [/(subscription|netflix|spotify|prime|disney|hulu|apple music|youtube premium|membership)/, "subscription"],
  [/(rent|landlord|mortgage|letting)/, "rent"],
  [/(gas bill|electric|water bill|utility|utilities|council tax|broadband|mobile|phone bill|energy)/, "utilities"],
  [/(salary|payroll|wages|paycheck|employer|bonus)/, "salary"],
  [/(transfer|standing order|internal|own account|moved to)/, "transfer"],
  [/(cinema|entertainment|game|gaming|steam|concert|theatre|ticket|sport)/, "entertainment"],
  [/(pharmacy|health|medical|doctor|dentist|hospital|nhs|clinic|optician)/, "health"],
  [/(flight|airline|hotel|travel|booking|airbnb|train|rail|taxi|uber|holiday)/, "travel"],
  [/(school|tuition|course|university|college|udemy|education|book shop)/, "education"],
  [/(invest|stocks|shares|etf|crypto|brokerage|pension)/, "investment"],
  [/(amazon|retail|shop|store|clothing|argos|ebay|asos|purchase|online order)/, "shopping"],
];

/** Merchant category codes are unreliable in the sandbox, so text wins first. */
export function inferCategory(raw: RawTransaction): Category {
  const text = `${raw.MerchantDetails?.MerchantName ?? ""} ${raw.TransactionInformation ?? ""} ${raw.ProprietaryBankTransactionCode?.Code ?? ""}`.toLowerCase();
  for (const [pattern, category] of CATEGORY_RULES) {
    if (pattern.test(text)) return category;
  }
  if (raw.CreditDebitIndicator === "Credit") return "transfer";
  return "other";
}

/**
 * Transactions come back paged (pageSize 50). Follow pageIndex until we have
 * Pagination.total, so an account with a long history isn't silently truncated.
 */
async function fetchAllTransactions(accountId: string): Promise<RawTransaction[]> {
  const all: RawTransaction[] = [];
  let pageIndex = 0;
  const MAX_PAGES = 40; // ponytail: 2000 transactions is plenty; guards a bad `total`

  while (pageIndex < MAX_PAGES) {
    const res = await get<{ Data?: { Transaction?: RawTransaction[]; Pagination?: Pagination } }>(
      `/accounts/${accountId}/transactions?pageIndex=${pageIndex}`,
    );
    const page = res.Data?.Transaction ?? [];
    all.push(...page);

    const total = res.Data?.Pagination?.total;
    const size = res.Data?.Pagination?.pageSize ?? page.length;
    // Stop when the page came back short or we've collected everything the bank says exists.
    if (page.length === 0 || size === 0 || page.length < size) break;
    if (typeof total === "number" && all.length >= total) break;
    pageIndex++;
  }

  return all;
}

function num(v?: string): number {
  const n = Number.parseFloat(v ?? "");
  return Number.isFinite(n) ? n : 0;
}

function pickBalance(balances: RawBalance[]): { amount: number; currency: string; indicator: string } | null {
  if (balances.length === 0) return null;
  // Prefer the closing available balance; fall back to whatever came back first.
  const preferred = balances.find((b) => b.Type === "CLAV") ?? balances.find((b) => b.Type === "ITBD") ?? balances[0];
  return {
    amount: num(preferred.Amount?.Amount),
    currency: preferred.Amount?.Currency ?? "GBP",
    indicator: preferred.CreditDebitIndicator ?? "Credit",
  };
}

export type BankSnapshot = {
  live: true;
  fetchedAt: string;
  currency: string;
  accounts: Account[];
  transactions: Transaction[];
  scoredBy: "python" | "none";
  warnings: string[];
};

// A full snapshot is 1 + 2N API calls — around 10 seconds for 30 accounts. The AI
// agent can call several read tools to answer one question, and each used to
// re-fetch everything. This cache makes the first call pay the cost and the rest
// free, and collapses concurrent callers onto a single in-flight request.
const SNAPSHOT_TTL_MS = 60_000;
let cached: { at: number; snapshot: BankSnapshot } | null = null;
let inFlight: Promise<BankSnapshot> | null = null;

/**
 * Cached snapshot. Pass `force` after a write (new account, posted transaction) to
 * bypass the cache. Tokens live 300s, so a 60s TTL never serves data from a
 * previous session.
 */
export async function fetchBankSnapshot(options?: { force?: boolean }): Promise<BankSnapshot> {
  if (!options?.force && cached && Date.now() - cached.at < SNAPSHOT_TTL_MS) {
    return cached.snapshot;
  }
  // Two callers arriving together share one fetch rather than doubling the load.
  if (!options?.force && inFlight) return inFlight;

  inFlight = buildSnapshot()
    .then((snapshot) => {
      cached = { at: Date.now(), snapshot };
      return snapshot;
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}

/** Drops the cache so the next read hits the bank. Call after any write. */
export function invalidateSnapshotCache(): void {
  cached = null;
}

/**
 * Everything the app needs, in one round of parallel calls.
 * Throws if authentication or the accounts list fails — callers decide whether
 * to surface the error or fall back.
 */
async function buildSnapshot(): Promise<BankSnapshot> {
  const warnings: string[] = [];

  const accountsRes = await get<{ Data?: { Account?: RawAccount[] } }>("/accounts?type=domestic");
  const rawAccounts = accountsRes.Data?.Account ?? [];
  if (rawAccounts.length === 0) throw new Error("Bank returned no accounts");

  // Balances and transactions for every account, all at once.
  const [balanceResults, txResults] = await Promise.all([
    Promise.allSettled(
      rawAccounts.map((a) =>
        get<{ Data?: { Balance?: RawBalance[] } }>(`/accounts/${a.AccountId}/balances`)
          .then((r) => ({ id: a.AccountId, balances: r.Data?.Balance ?? [] })),
      ),
    ),
    Promise.allSettled(
      rawAccounts.map((a) => fetchAllTransactions(a.AccountId).then((txs) => ({ id: a.AccountId, txs }))),
    ),
  ]);

  const balanceById = new Map<string, ReturnType<typeof pickBalance>>();
  for (const r of balanceResults) {
    if (r.status === "fulfilled") balanceById.set(r.value.id, pickBalance(r.value.balances));
    else warnings.push(`balance fetch failed: ${String(r.reason).slice(0, 120)}`);
  }

  let currency = "GBP";

  const accounts: Account[] = rawAccounts.map((raw, i) => {
    const meta = raw.Account?.[0];
    const bal = balanceById.get(raw.AccountId) ?? null;
    const type = inferAccountType(raw);
    if (bal?.currency) currency = bal.currency;
    // Credit and loan balances represent money owed, so they read negative here —
    // the app's net-worth maths depends on that sign.
    const magnitude = bal?.amount ?? 0;
    const owed = type === "credit" || type === "loan";
    const signed = owed ? -Math.abs(magnitude) : bal?.indicator === "Debit" ? -magnitude : magnitude;
    const identification = meta?.Identification ?? raw.AccountId;

    return {
      id: `bank-${raw.AccountId}`,
      bank: raw.Servicer?.Name && raw.Servicer.Name !== "ServicerName" ? raw.Servicer.Name : "Mock Bank (OBIE)",
      name: raw.Nickname?.trim() || raw.Description?.trim() || meta?.Name || `Account ${i + 1}`,
      last4: identification.slice(-4),
      type,
      balance: signed,
      color: COLORS[i % COLORS.length],
      syncedAt: new Date().toISOString(),
    };
  });

  const transactions: Transaction[] = [];
  for (const r of txResults) {
    if (r.status !== "fulfilled") {
      warnings.push(`transaction fetch failed: ${String(r.reason).slice(0, 120)}`);
      continue;
    }
    for (const t of r.value.txs) {
      const magnitude = Math.abs(num(t.Amount?.Amount));
      const date = t.BookingDateTime ?? t.ValueDateTime ?? new Date().toISOString();
      const category = inferCategory(t);
      transactions.push({
        id: t.TransactionId,
        date,
        accountId: `bank-${r.value.id}`,
        merchant: t.MerchantDetails?.MerchantName?.trim() || t.TransactionInformation?.trim() || "Unknown merchant",
        category,
        // Debit leaves the account, so it is an outflow.
        amount: t.CreditDebitIndicator === "Credit" ? magnitude : -magnitude,
        risk: 0, // filled in by the Python engine below
        reasons: [t.TransactionInformation?.trim() || `${t.Status ?? "BOOK"} · ${t.TransactionReference ?? t.TransactionId}`],
        isSubscription: category === "subscription",
      });
    }
  }

  transactions.sort((a, b) => +new Date(b.date) - +new Date(a.date));

  const scoredBy = await attachRiskScores(transactions, warnings);

  return {
    live: true,
    fetchedAt: new Date().toISOString(),
    currency,
    accounts,
    transactions,
    scoredBy,
    warnings,
  };
}

/**
 * Risk comes from the Python fraud engine so every page shows the same number.
 * If the engine is down the transactions keep risk 0 rather than a random score —
 * a fake risk figure is worse than an honest zero.
 */
async function attachRiskScores(transactions: Transaction[], warnings: string[]): Promise<"python" | "none"> {
  if (transactions.length === 0) return "none";
  try {
    const { scoreBatchPy } = await import("./fraud/python-client");
    const res = await scoreBatchPy(
      "live-bank",
      transactions.map((t) => ({
        id: t.id,
        amount: Math.abs(t.amount),
        merchant: t.merchant,
        category: t.category,
        hour: new Date(t.date).getUTCHours(),
        date: t.date,
      })),
    );
    const scoreById = new Map(res.alerts.map((a) => [a.transactionId, a]));
    for (const t of transactions) {
      const alert = scoreById.get(t.id);
      if (!alert) continue;
      t.risk = Math.round(alert.score * 100);
      if (alert.reason && alert.reason !== "Normal transaction") {
        t.reasons = alert.reason.split(";").map((r) => r.trim()).filter(Boolean);
      }
      t.isNewPayee = alert.signals.some((s) => s.name === "new_merchant" && s.value > s.threshold);
    }
    return "python";
  } catch (e) {
    warnings.push(`fraud engine offline, risk not scored (${(e as Error).message}) — start it with: npm run fraud`);
    return "none";
  }
}
