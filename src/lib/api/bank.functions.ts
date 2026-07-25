import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { bankingService } from "../banking/service";
import { syncAll } from "../banking/sync-service";
import * as repo from "../banking/supabase-repo";
import type { ApiResult, AccountDTO, TransactionDTO, BalanceDTO } from "../banking/types";

export const connectBank = createServerFn({ method: "POST" })
  .validator(z.object({ nickname: z.string().optional() }))
  .handler(async ({ data }): Promise<ApiResult<{ message: string; accountId: string }>> => {
    try {
      const test = await bankingService.testConnection();
      if (!test.ok) return { success: false, data: null, error: test.message };
      const { createAccount } = await import("../banking/raw-api");
      const { normalizeAccount } = await import("../banking/normalizer");
      const raw = await createAccount(data.nickname);
      const acct = normalizeAccount(raw, raw.balance);
      const synced = await repo.upsertAccounts([acct]);
      return {
        success: true,
        data: { message: `Connected and synced ${synced} account(s)`, accountId: acct.id },
        error: null,
      };
    } catch (e) {
      return { success: false, data: null, error: (e as Error).message };
    }
  });

export const syncBank = createServerFn({ method: "POST" }).handler(async (): Promise<ApiResult<{
  accountsSynced: number;
  transactionsSynced: number;
  duplicatesSkipped: number;
  syncedAt: string;
}>> => {
  try {
    const result = await syncAll();
    if (!result.success) {
      return { success: false, data: null, error: result.errors.join("; ") };
    }
    return {
      success: true,
      data: {
        accountsSynced: result.accountsSynced,
        transactionsSynced: result.transactionsSynced,
        duplicatesSkipped: result.duplicatesSkipped,
        syncedAt: result.syncedAt,
      },
      error: null,
    };
  } catch (e) {
    return { success: false, data: null, error: (e as Error).message };
  }
});

export const fetchAccountsApi = createServerFn({ method: "GET" }).handler(async (): Promise<ApiResult<AccountDTO[]>> => {
  try {
    const accounts = await bankingService.getAccounts();
    return { success: true, data: accounts, error: null };
  } catch (e) {
    const dbAccounts = await repo.getAccounts();
    return { success: true, data: dbAccounts, error: null };
  }
});

export const fetchAccountByIdApi = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }): Promise<ApiResult<AccountDTO>> => {
    try {
      const { rawApi } = await import("../banking");
      const { normalizeAccount } = await import("../banking/normalizer");
      const raw = await rawApi.fetchAccountById(data.id);
      const account = normalizeAccount(raw);
      return { success: true, data: account, error: null };
    } catch {
      const dbAccount = await repo.getAccountById(data.id);
      if (!dbAccount) return { success: false, data: null, error: "Account not found" };
      return { success: true, data: dbAccount, error: null };
    }
  });

export const fetchBalancesApi = createServerFn({ method: "GET" }).handler(async (): Promise<ApiResult<BalanceDTO[]>> => {
  try {
    const balances = await bankingService.getBalances();
    return { success: true, data: balances, error: null };
  } catch {
    const dbBalances = await repo.getBalances();
    return { success: true, data: dbBalances, error: null };
  }
});

export const fetchTransactionsApi = createServerFn({ method: "GET" })
  .validator(z.object({ accountId: z.string().optional() }))
  .handler(async ({ data }): Promise<ApiResult<TransactionDTO[]>> => {
    try {
      if (data.accountId) {
        const txns = await bankingService.getTransactions(data.accountId);
        return { success: true, data: txns, error: null };
      }
      const txns = await repo.getTransactions();
      return { success: true, data: txns, error: null };
    } catch {
      const txns = await repo.getTransactions(data.accountId);
      return { success: true, data: txns, error: null };
    }
  });
