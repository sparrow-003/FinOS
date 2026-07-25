import type { AccountDTO, BalanceDTO, TransactionDTO } from "./types";

const BANK_LABELS: Record<string, string> = {
  "Banfico Payments": "Banfico",
  default: "OBIE Sandbox",
};

function inferType(obieType: string, subType: string): AccountDTO["type"] {
  const t = `${obieType}/${subType}`.toLowerCase();
  if (t.includes("savings") || t.includes("svgs")) return "savings";
  if (t.includes("credit") || t.includes("cred")) return "credit";
  if (t.includes("loan")) return "loan";
  if (t.includes("investment") || t.includes("inve")) return "investment";
  return "checking";
}

const PALETTE = ["#0ea5e9", "#8b5cf6", "#f59e0b", "#10b981", "#ef4444"];
let colorIdx = 0;
function nextColor(): string {
  return PALETTE[colorIdx++ % PALETTE.length];
}

export function normalizeAccount(
  raw: {
    AccountId: string;
    Currency: string;
    AccountType: string;
    AccountSubType: string;
    Account?: { SchemeName: string; Identification: string; Name: string }[];
  },
  balance?: number,
): AccountDTO {
  const meta = raw.Account?.[0];
  const bankName = BANK_LABELS[meta?.Name ?? ""] ?? BANK_LABELS.default;
  return {
    id: raw.AccountId,
    bankName,
    accountNumber: meta?.Identification ?? raw.AccountId,
    nickname: meta?.Name ?? `Account ${raw.AccountId}`,
    type: inferType(raw.AccountType, raw.AccountSubType),
    currency: raw.Currency,
    balance: balance ?? 0,
    status: "active",
    color: nextColor(),
    syncedAt: new Date().toISOString(),
  };
}

export function normalizeBalance(raw: {
  AccountId: string;
  Amount: { Amount: string; Currency: string };
  CreditDebitIndicator: "Credit" | "Debit";
  LastUpdatedDateTime?: string;
}): BalanceDTO {
  return {
    accountId: raw.AccountId,
    currentBalance: Number.parseFloat(raw.Amount.Amount),
    currency: raw.Amount.Currency,
    creditDebitIndicator: raw.CreditDebitIndicator,
    lastUpdated: raw.LastUpdatedDateTime ?? new Date().toISOString(),
  };
}

const FALLBACK_MERCHANTS = [
  "Online Retail",
  "Subscription",
  "Transfer",
  "Payment",
  "Unknown Merchant",
];

export function normalizeTransaction(raw: {
  TransactionId: string;
  AccountId: string;
  Amount: { Amount: string; Currency: string };
  CreditDebitIndicator: "Credit" | "Debit";
  Status: string;
  BookingDateTime: string;
  TransactionInformation?: string;
  MerchantDetails?: { MerchantName?: string };
}): TransactionDTO {
  const amount = Number.parseFloat(raw.Amount.Amount);
  const merchant =
    raw.MerchantDetails?.MerchantName ??
    raw.TransactionInformation ??
    FALLBACK_MERCHANTS[Math.floor(Math.random() * FALLBACK_MERCHANTS.length)];
  return {
    id: raw.TransactionId,
    accountId: raw.AccountId,
    amount,
    currency: raw.Amount.Currency,
    merchant,
    description: raw.TransactionInformation ?? merchant,
    creditDebitIndicator: raw.CreditDebitIndicator,
    date: raw.BookingDateTime,
    status: raw.Status,
    category: "general",
    risk: amount > 1000 ? 0.2 : Math.random() * 0.1,
  };
}
