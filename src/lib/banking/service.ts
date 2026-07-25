import type { AccountDTO, BalanceDTO, TransactionDTO, SyncResult, BankConnectionStatus } from "./types";
import * as rawApi from "./raw-api";
import * as normalizer from "./normalizer";
import * as repo from "./supabase-repo";
import * as tokenStore from "./token-store";
import { syncAll } from "./sync-service";

export class BankingService {
  async getAccessToken(): Promise<string> {
    return tokenStore.getAccessToken();
  }

  async testConnection(): Promise<{ ok: boolean; message: string }> {
    try {
      await tokenStore.getAccessToken();
      await rawApi.fetchAccounts();
      return { ok: true, message: "Connected to OBIE sandbox" };
    } catch (e) {
      return { ok: false, message: (e as Error).message };
    }
  }

  async syncAll(): Promise<SyncResult> {
    return syncAll();
  }

  async getAccounts(): Promise<AccountDTO[]> {
    try {
      const raw = await rawApi.fetchAccounts();
      const rawBalances = await rawApi.fetchAllBalances();
      const balanceMap = new Map(rawBalances.map((b) => [b.AccountId, Number.parseFloat(b.Amount.Amount)]));
      return raw.map((a) => normalizer.normalizeAccount(a, balanceMap.get(a.AccountId)));
    } catch {
      return repo.getAccounts();
    }
  }

  async getAccountById(accountId: string): Promise<AccountDTO | null> {
    try {
      const raw = await rawApi.fetchAccountById(accountId);
      return normalizer.normalizeAccount(raw);
    } catch {
      return repo.getAccountById(accountId);
    }
  }

  async getBalances(): Promise<BalanceDTO[]> {
    try {
      const raw = await rawApi.fetchAllBalances();
      return raw.map((b) => normalizer.normalizeBalance(b));
    } catch {
      return repo.getBalances();
    }
  }

  async getAccountBalances(accountId: string): Promise<BalanceDTO[]> {
    const raw = await rawApi.fetchAccountBalances(accountId);
    return raw.map((b) => normalizer.normalizeBalance(b));
  }

  async getTransactions(accountId: string): Promise<TransactionDTO[]> {
    try {
      const raw = await rawApi.fetchTransactions(accountId);
      return raw.map((t) => normalizer.normalizeTransaction(t));
    } catch {
      return repo.getTransactions(accountId);
    }
  }

  async getStatus(): Promise<BankConnectionStatus> {
    try {
      const accounts = await this.getAccounts();
      const test = await this.testConnection();
      return {
        connected: test.ok,
        lastSyncAt: accounts[0]?.syncedAt ?? null,
        accountsCount: accounts.length,
        transactionsCount: 0,
        error: test.ok ? null : test.message,
      };
    } catch (e) {
      return {
        connected: false,
        lastSyncAt: null,
        accountsCount: 0,
        transactionsCount: 0,
        error: (e as Error).message,
      };
    }
  }
}

export const bankingService = new BankingService();
