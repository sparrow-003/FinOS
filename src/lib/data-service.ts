// Client-side data service — provides React Query hooks for bank-backed data
// with automatic fallback to deterministic mock data from finos-data.ts.
//
// Architecture:
//   Page → useAccounts() / useTransactions() → Server fn → Bank API / Supabase
//                                          ↘ Mock fallback (finos-data.ts)
//
// Every hook follows the same pattern:
//   1. Try the real data source (bank API / Supabase)
//   2. On failure, log a warning and return mock data
//   3. Cache results with sensible stale times

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  linkBankAccount,
  fetchLinkedAccounts,
  fetchAccountBalance,
  fetchAccountTransactions,
} from "./bank.functions";
import {
  ACCOUNTS as MOCK_ACCOUNTS,
  TRANSACTIONS as MOCK_TRANSACTIONS,
  totalLiquidity,
  totalDebt,
  totalInvestments,
  netWorth,
  monthlyIncome,
  monthlyExpenses,
  monthlySavings,
  savingsRate,
  healthScore,
  cashflowForecast,
  spendByCategory,
  spendByMerchant,
  dailySpending,
  monthlyIncomeExpense,
  weekendVsWeekday,
  flaggedTransactions,
  subscriptions,
  upcomingBills,
  anomalies,
  categoryColor,
  currency,
  type Account,
  type Transaction,
  type AccountType,
} from "./finos-data";

// ---------------------------------------------------------------------------
// Query keys — used for cache management
// ---------------------------------------------------------------------------
export const QK = {
  accounts: ["bank", "accounts"] as const,
  transactions: (accountId: string) => ["bank", "transactions", accountId] as const,
  balance: (accountId: string) => ["bank", "balance", accountId] as const,
};

// ---- Re-export computed analytics so pages can import all from data-service ----
export {
  totalLiquidity,
  totalDebt,
  totalInvestments,
  netWorth,
  monthlyIncome,
  monthlyExpenses,
  monthlySavings,
  savingsRate,
  healthScore,
  cashflowForecast,
  spendByCategory,
  spendByMerchant,
  dailySpending,
  monthlyIncomeExpense,
  weekendVsWeekday,
  flaggedTransactions,
  subscriptions,
  upcomingBills,
  anomalies,
  categoryColor,
  currency,
};

export type { Account, Transaction, AccountType };

// ---------------------------------------------------------------------------
// useAccounts — fetch all accounts (bank API → mock fallback)
// ---------------------------------------------------------------------------
export function useAccounts() {
  return useQuery({
    queryKey: QK.accounts,
    queryFn: async (): Promise<Account[]> => {
      try {
        const accounts = await fetchLinkedAccounts();
        if (accounts.length > 0) return accounts;
      } catch (e) {
        console.warn("[data-service] Bank API unavailable, falling back to mock accounts", e);
      }
      return MOCK_ACCOUNTS;
    },
    staleTime: 30_000, // 30s before re-fetch
    refetchOnWindowFocus: false,
  });
}

// ---------------------------------------------------------------------------
// useTransactions — fetch transactions for an account (or all)
// ---------------------------------------------------------------------------
export function useTransactions(accountId?: string) {
  return useQuery({
    queryKey: QK.transactions(accountId ?? "__all__"),
    queryFn: async (): Promise<Transaction[]> => {
      // If this is a bank-linked account, try the API
      if (accountId?.startsWith("bank-")) {
        try {
          const txs = await fetchAccountTransactions({ data: { accountId } });
          if (txs.length > 0) return txs;
        } catch (e) {
          console.warn("[data-service] Bank tx unavailable, falling back to mock", e);
        }
      }

      // Mock fallback
      if (accountId) {
        return MOCK_TRANSACTIONS.filter((t) => t.accountId === accountId);
      }
      return MOCK_TRANSACTIONS;
    },
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
}

// ---------------------------------------------------------------------------
// useAccountBalance — fetch balance for a specific bank account
// ---------------------------------------------------------------------------
export function useAccountBalance(accountId: string) {
  return useQuery({
    queryKey: QK.balance(accountId),
    queryFn: async () => {
      if (accountId.startsWith("bank-")) {
        try {
          return await fetchAccountBalance({ data: { accountId } });
        } catch (e) {
          console.warn("[data-service] Bank balance unavailable", e);
        }
      }
      // Fallback: look up from mock accounts
      const mock = MOCK_ACCOUNTS.find((a) => a.id === accountId);
      if (mock) {
        return {
          amount: Math.abs(mock.balance),
          currency: "USD",
          creditDebitIndicator: mock.balance >= 0 ? "Credit" : "Debit",
        };
      }
      return { amount: 0, currency: "USD", creditDebitIndicator: "Credit" };
    },
    staleTime: 15_000,
    refetchOnWindowFocus: false,
  });
}

// ---------------------------------------------------------------------------
// Analytics hooks — compute financial metrics from live account data
// (falls back to mock accounts when bank not connected)
// ---------------------------------------------------------------------------

export type AccountAnalytics = {
  totalLiquidity: number;
  totalDebt: number;
  totalInvestments: number;
  netWorth: number;
};

export function useAccountAnalytics(): AccountAnalytics {
  const { data: accounts = MOCK_ACCOUNTS } = useAccounts();

  const liquidity = accounts
    .filter((a) => a.type === "checking" || a.type === "savings")
    .reduce((s, a) => s + a.balance, 0);
  const debt = Math.abs(
    accounts
      .filter((a) => a.type === "credit" || a.type === "loan")
      .reduce((s, a) => s + a.balance, 0),
  );
  const investments = accounts
    .filter((a) => a.type === "investment")
    .reduce((s, a) => s + a.balance, 0);

  return {
    totalLiquidity: liquidity,
    totalDebt: debt,
    totalInvestments: investments,
    netWorth: liquidity + investments - debt,
  };
}

// ---------------------------------------------------------------------------
// useLinkAccount — mutation to link a new bank account
// ---------------------------------------------------------------------------
export function useLinkAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (nickname?: string) => {
      return linkBankAccount({ data: { nickname } });
    },
    onSuccess: (newAccount) => {
      // Optimistically add to cache so the UI updates immediately
      qc.setQueryData<Account[]>(QK.accounts, (old = []) => {
        // Avoid duplicates
        if (old.some((a) => a.id === newAccount.id)) return old;
        return [...old, newAccount];
      });
    },
  });
}
