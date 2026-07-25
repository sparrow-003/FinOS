import type { AccountDTO, BalanceDTO, TransactionDTO, SyncResult } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

function hasServiceKey(): boolean {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

async function getAdmin(): Promise<SupabaseClient | null> {
  if (!hasServiceKey()) return null;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return supabaseAdmin;
  } catch {
    return null;
  }
}

export async function upsertAccounts(accounts: AccountDTO[]): Promise<number> {
  const supabase = await getAdmin();
  if (!supabase) return 0;
  let count = 0;
  for (const a of accounts) {
    const { error } = await supabase.from("linked_accounts").upsert(
      {
        obie_account_id: a.id,
        bank_name: a.bankName,
        account_number: a.accountNumber,
        nickname: a.nickname,
        type: a.type,
        currency: a.currency,
        balance: a.balance,
        status: a.status,
        color: a.color,
        synced_at: a.syncedAt,
      },
      { onConflict: "obie_account_id" },
    );
    if (!error) count++;
  }
  return count;
}

export async function upsertBalances(balances: BalanceDTO[]): Promise<number> {
  const supabase = await getAdmin();
  if (!supabase) return 0;
  let count = 0;
  for (const b of balances) {
    const { error } = await supabase.from("account_balances").upsert(
      {
        account_id: b.accountId,
        current_balance: b.currentBalance,
        currency: b.currency,
        credit_debit_indicator: b.creditDebitIndicator,
        last_updated: b.lastUpdated,
      },
      { onConflict: "account_id" },
    );
    if (!error) count++;
  }
  return count;
}

const TX_TABLE = "bank_transactions";

export async function upsertTransactions(
  txns: TransactionDTO[],
): Promise<{ inserted: number; skipped: number }> {
  const supabase = await getAdmin();
  if (!supabase) return { inserted: 0, skipped: 0 };
  const existing = await fetchExistingTransactionIds(txns.map((t) => t.id));
  const newTxns = txns.filter((t) => !existing.has(t.id));
  if (newTxns.length === 0) return { inserted: 0, skipped: txns.length };
  let inserted = 0;
  for (const t of newTxns) {
    const { error } = await supabase.from(TX_TABLE).insert({
      obie_transaction_id: t.id,
      account_id: t.accountId,
      amount: t.amount,
      currency: t.currency,
      merchant: t.merchant,
      description: t.description,
      credit_debit_indicator: t.creditDebitIndicator,
      transaction_date: t.date,
      status: t.status,
      category: t.category,
      risk_score: t.risk,
    });
    if (!error) inserted++;
  }
  return { inserted, skipped: txns.length - inserted };
}

async function fetchExistingTransactionIds(ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const supabase = await getAdmin();
  if (!supabase) return new Set();
  const { data } = await supabase
    .from(TX_TABLE)
    .select("obie_transaction_id")
    .in("obie_transaction_id", ids);
  return new Set((data ?? []).map((r: { obie_transaction_id: string }) => r.obie_transaction_id));
}

export async function getAccounts(): Promise<AccountDTO[]> {
  const supabase = await getAdmin();
  if (!supabase) return [];
  const { data } = await supabase.from("linked_accounts").select("*");
  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: r.obie_account_id as string,
    bankName: r.bank_name as string,
    accountNumber: r.account_number as string,
    nickname: r.nickname as string,
    type: r.type as AccountDTO["type"],
    currency: r.currency as string,
    balance: Number(r.balance),
    status: r.status as string,
    color: r.color as string,
    syncedAt: (r.synced_at as string) ?? "",
  }));
}

export async function getAccountById(obieAccountId: string): Promise<AccountDTO | null> {
  const supabase = await getAdmin();
  if (!supabase) return null;
  const { data } = await supabase.from("linked_accounts").select("*").eq("obie_account_id", obieAccountId).single();
  if (!data) return null;
  const r = data as Record<string, unknown>;
  return {
    id: r.obie_account_id as string,
    bankName: r.bank_name as string,
    accountNumber: r.account_number as string,
    nickname: r.nickname as string,
    type: r.type as AccountDTO["type"],
    currency: r.currency as string,
    balance: Number(r.balance),
    status: r.status as string,
    color: r.color as string,
    syncedAt: (r.synced_at as string) ?? "",
  };
}

export async function getTransactions(accountId?: string): Promise<TransactionDTO[]> {
  const supabase = await getAdmin();
  if (!supabase) return [];
  let query = supabase.from(TX_TABLE).select("*").order("transaction_date", { ascending: false });
  if (accountId) query = query.eq("account_id", accountId);
  const { data } = await query;
  return (data ?? []).map((r: Record<string, unknown>) => ({
    id: r.obie_transaction_id as string,
    accountId: r.account_id as string,
    amount: Number(r.amount),
    currency: r.currency as string,
    merchant: r.merchant as string,
    description: r.description as string,
    creditDebitIndicator: r.credit_debit_indicator as "Credit" | "Debit",
    date: r.transaction_date as string,
    status: r.status as string,
    category: r.category as string,
    risk: Number(r.risk_score),
  }));
}

export async function getSyncTimestamps(): Promise<Record<string, string>> {
  const supabase = await getAdmin();
  if (!supabase) return {};
  const { data } = await supabase.from("bank_transactions").select("account_id, transaction_date").order("transaction_date", { ascending: false }).limit(1);
  if (!data || data.length === 0) return {};
  return { lastSyncAt: data[0].transaction_date as string };
}

export async function getBalances(): Promise<BalanceDTO[]> {
  const supabase = await getAdmin();
  if (!supabase) return [];
  const { data } = await supabase.from("account_balances").select("*");
  return (data ?? []).map((r: Record<string, unknown>) => ({
    accountId: r.account_id as string,
    currentBalance: Number(r.current_balance),
    currency: r.currency as string,
    creditDebitIndicator: r.credit_debit_indicator as "Credit" | "Debit",
    lastUpdated: r.last_updated as string,
  }));
}
