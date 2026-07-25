import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { bankingService } from "./banking/service";
import { syncAll } from "./banking/sync-service";
import * as repo from "./banking/supabase-repo";
import type { Account } from "./finos-data";

export { connectBank, syncBank, fetchAccountsApi, fetchAccountByIdApi, fetchBalancesApi, fetchTransactionsApi } from "./api/bank.functions";

const ACCOUNT_TYPE_MAP: Record<string, Account["type"]> = {
  CACC: "checking",
  SVGS: "savings",
  CRED: "credit",
  LOAN: "loan",
  OTHR: "checking",
};

const COLORS = [
  "hsl(199 100% 40%)",
  "hsl(160 84% 39%)",
  "hsl(36 100% 57%)",
  "hsl(340 82% 52%)",
  "hsl(268 83% 58%)",
  "hsl(48 96% 50%)",
];

let colorIndex = 0;

function nextColor(): string {
  return COLORS[colorIndex++ % COLORS.length];
}

function toAccount(
  dto: { id: string; nickname: string; type: string; currency: string; balance: number; accountNumber?: string },
  linkedId: string,
): Account {
  return {
    id: linkedId,
    bank: "OBIE Sandbox",
    name: dto.nickname,
    last4: (dto.accountNumber ?? dto.id).slice(-4),
    type: (ACCOUNT_TYPE_MAP[dto.type] as Account["type"]) ?? "checking",
    balance: dto.balance,
    color: nextColor(),
  };
}

export const linkBankAccount = createServerFn({ method: "POST" })
  .validator(z.object({ nickname: z.string().optional() }))
  .handler(async ({ data }) => {
    const { createAccount } = await import("./banking/raw-api");
    const { normalizeAccount } = await import("./banking/normalizer");
    const { upsertAccounts } = await import("./banking/supabase-repo");

    const raw = await createAccount(data.nickname);
    const acct = normalizeAccount(raw, raw.balance);
    await upsertAccounts([acct]);
    return toAccount(acct, `bank-${acct.id}`);
  });

export const fetchLinkedAccounts = createServerFn({ method: "GET" }).handler(async () => {
  const dtos = await bankingService.getAccounts();
  return dtos.map((d, i) => {
    colorIndex = i;
    return toAccount(d, `bank-${d.id}`);
  });
});

export const fetchAccountBalance = createServerFn({ method: "GET" })
  .validator(z.object({ accountId: z.string() }))
  .handler(async ({ data }) => {
    const rawId = data.accountId.replace("bank-", "");
    const balances = await bankingService.getAccountBalances(rawId);
    return {
      amount: balances[0]?.currentBalance ?? 0,
      currency: balances[0]?.currency ?? "GBP",
      creditDebitIndicator: balances[0]?.creditDebitIndicator ?? "Credit",
    };
  });

export const fetchAccountTransactions = createServerFn({ method: "GET" })
  .validator(z.object({ accountId: z.string() }))
  .handler(async ({ data }) => {
    const rawId = data.accountId.replace("bank-", "");
    const txns = await bankingService.getTransactions(rawId);
    return txns.map((t, i) => ({
      id: `btx-${i}`,
      date: t.date,
      accountId: data.accountId,
      merchant: t.merchant,
      category: "other" as const,
      amount: t.creditDebitIndicator === "Credit" ? t.amount : -t.amount,
      risk: t.risk,
      reasons: ["Verified bank transaction"],
    }));
  });

export const createBankTx = createServerFn({ method: "POST" })
  .validator(
    z.object({ accountId: z.string(), amount: z.number().optional(), info: z.string().optional() }),
  )
  .handler(async ({ data }) => {
    const { createTransaction } = await import("./banking/raw-api");
    const raw = await createTransaction(
      data.accountId.replace("bank-", ""),
      data.amount,
      data.info,
    );
    return {
      transactionId: raw.TransactionId,
      amount: Number.parseFloat(raw.Amount.Amount),
      currency: raw.Amount.Currency,
      creditDebitIndicator: raw.CreditDebitIndicator,
      status: raw.Status,
      bookingDateTime: raw.BookingDateTime,
      transactionInformation: raw.TransactionInformation ?? "",
      merchantName: raw.TransactionInformation ?? "",
    };
  });

export const testBankConnection = createServerFn({ method: "GET" }).handler(async () => {
  const results: Array<{ step: string; status: string; detail?: string }> = [];

  const conn = await bankingService.testConnection();
  results.push({ step: "getAccessToken", status: conn.ok ? "ok" : "error", detail: conn.message });
  if (!conn.ok) return { success: false, results };

  try {
    const acct = await bankingService.getAccounts();
    results.push({ step: "getBankAccounts", status: "ok", detail: `${acct.length} account(s) found` });
  } catch (e) {
    results.push({ step: "getBankAccounts", status: "error", detail: String(e) });
  }

  try {
    const balances = await bankingService.getBalances();
    results.push({ step: "getBalances", status: "ok", detail: `${balances.length} balance(s) found` });
  } catch (e) {
    results.push({ step: "getBalances", status: "error", detail: String(e) });
  }

  return { success: true, results };
});

export { getAccessToken as refreshBankToken } from "./banking/token-store";
