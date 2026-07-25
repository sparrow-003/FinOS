import type { AccountDTO, BalanceDTO, SyncResult } from "./types";
import * as rawApi from "./raw-api";
import * as normalizer from "./normalizer";
import * as repo from "./supabase-repo";

export async function syncAll(): Promise<SyncResult> {
  const errors: string[] = [];
  try {
    const rawAccounts = await rawApi.fetchAccounts();
    const rawBalances = await rawApi.fetchAllBalances();

    const balanceMap = new Map(
      rawBalances.map((b) => [b.AccountId, Number.parseFloat(b.Amount.Amount)]),
    );
    const accounts: AccountDTO[] = rawAccounts.map((a) =>
      normalizer.normalizeAccount(a, balanceMap.get(a.AccountId)),
    );

    const accountsSynced = await repo.upsertAccounts(accounts);

    const balances: BalanceDTO[] = rawBalances.map((b) => normalizer.normalizeBalance(b));
    await repo.upsertBalances(balances);

    let transactionsSynced = 0;
    let duplicatesSkipped = 0;
    for (const account of accounts) {
      try {
        const rawTxns = await rawApi.fetchTransactions(account.id);
        const txns = rawTxns.map((t) => normalizer.normalizeTransaction(t));
        const result = await repo.upsertTransactions(txns);
        transactionsSynced += result.inserted;
        duplicatesSkipped += result.skipped;
      } catch (e) {
        errors.push(`txns for ${account.id}: ${(e as Error).message}`);
      }
    }

    return {
      success: true,
      accountsSynced,
      transactionsSynced,
      duplicatesSkipped,
      errors,
      syncedAt: new Date().toISOString(),
    };
  } catch (e) {
    return {
      success: false,
      accountsSynced: 0,
      transactionsSynced: 0,
      duplicatesSkipped: 0,
      errors: [(e as Error).message],
      syncedAt: new Date().toISOString(),
    };
  }
}
