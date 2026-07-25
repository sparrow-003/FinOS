import { getAccessToken, getCredentials } from "./token-store";
import type {
  OBIEAccount,
  OBIEAccountsResponse,
  OBIEBalance,
  OBIEBalancesResponse,
  OBIETransaction,
  OBIETransactionsResponse,
  CreateAccountRequest,
  CreateTransactionRequest,
} from "./types";

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 500;

function apiBase(): string {
  return `https://core-api.${getCredentials().domain}/api/obie-aisp/v4.0`;
}

async function retry<T>(fn: () => Promise<T>): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt < MAX_RETRIES) {
        const delay = BASE_DELAY_MS * 2 ** (attempt - 1);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }
  throw lastErr;
}

async function authedFetch<T>(path: string, options?: RequestInit): Promise<T> {
  return retry(async () => {
    const token = await getAccessToken();
    const url = `${apiBase()}${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        ...options?.headers,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json, text/plain, */*",
      },
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`OBIE API ${res.status} ${res.statusText}: ${body}`);
    }
    return res.json() as Promise<T>;
  });
}

export async function fetchAccounts(): Promise<OBIEAccount[]> {
  const res = await authedFetch<OBIEAccountsResponse>("/accounts?type=domestic");
  return res.Data.Account;
}

export async function fetchAccountById(accountId: string): Promise<OBIEAccount> {
  const res = await authedFetch<OBIEAccountsResponse>(`/accounts/${accountId}`);
  return res.Data.Account[0];
}

export async function fetchAllBalances(): Promise<OBIEBalance[]> {
  const accounts = await fetchAccounts();
  const all: OBIEBalance[] = [];
  for (const a of accounts) {
    try {
      const bals = await fetchAccountBalances(a.AccountId);
      all.push(...bals);
    } catch { /* skip */ }
  }
  return all;
}

export async function fetchAccountBalances(accountId: string): Promise<OBIEBalance[]> {
  const res = await authedFetch<OBIEBalancesResponse>(`/accounts/${accountId}/balances`);
  return res.Data.Balance;
}

export async function fetchTransactions(accountId: string): Promise<OBIETransaction[]> {
  const res = await authedFetch<OBIETransactionsResponse>(`/accounts/${accountId}/transactions`);
  return res.Data.Transaction;
}

function randomDigits(length: number): string {
  let result = "";
  for (let i = 0; i < length; i++) result += Math.floor(Math.random() * 10);
  return result;
}

export async function createAccount(
  nickname?: string,
): Promise<OBIEAccount & { accountId: string; balance: number }> {
  const now = new Date().toISOString();
  const identification = randomDigits(14);
  const secondaryId = randomDigits(5);
  const balance = Number.parseFloat((Math.random() * 5000).toFixed(2));
  const chosenNickname = nickname ?? "New Account";

  const body: CreateAccountRequest = {
    Nickname: chosenNickname,
    StatusUpdateDateTime: now,
    OpeningDate: now,
    Status: "Enabled",
    AccountCategory: "Personal",
    AccountTypeCode: "CACC",
    Balance: String(balance),
    Currency: "GBP",
    Account: [
      {
        SchemeName: "UK.OBIE.SortCodeAccountNumber",
        Identification: identification,
        Name: chosenNickname,
        SecondaryIdentification: secondaryId,
      },
    ],
    Servicer: {
      SchemeName: "UK.OBIE.BICFI",
      Identification: "SC802001",
      Name: "ServicerNameSample",
    },
    StatementFrequencyAndFormat: [
      { CommunicationMethod: "EMAL", Format: "DPDF", Frequency: "DAIL" },
    ],
    InternationalAccount: false,
  };

  const raw = await authedFetch<{
    Data?: { Account?: Array<{ AccountId: string; Currency: string; AccountType: string; AccountSubType: string }> };
  }>("/accounts", {
    method: "POST",
    body: JSON.stringify(body),
  });

  const a = raw?.Data?.Account?.[0];
  return {
    AccountId: a?.AccountId ?? `sim-${randomDigits(8)}`,
    Currency: a?.Currency ?? "GBP",
    AccountType: a?.AccountType ?? "Personal",
    AccountSubType: a?.AccountSubType ?? "Current",
    accountId: a?.AccountId ?? `sim-${randomDigits(8)}`,
    balance,
  };
}

export async function createTransaction(
  accountId: string,
  amount?: number,
  info?: string,
): Promise<OBIETransaction> {
  const amt = amount ?? Number.parseFloat((Math.random() * 500).toFixed(2));
  const desc = info ?? "Payment";
  const body: CreateTransactionRequest = {
    TransactionReference: `Ref ${randomDigits(12)}`,
    Amount: { Amount: String(amt), Currency: "GBP" },
    CreditDebitIndicator: "Credit",
    Status: "PDNG",
    BookingDateTime: new Date().toISOString(),
    ValueDateTime: new Date().toISOString(),
    TransactionInformation: desc,
    BankTransactionCode: { Code: "IssuedCreditTransfer", SubCode: "AutomaticTransfer" },
    ProprietaryBankTransactionCode: { Code: "Transfer", Issuer: "CoreBank" },
    Balance: {
      Amount: { Amount: String((Math.random() * 5000).toFixed(2)), Currency: "GBP" },
      CreditDebitIndicator: "Credit",
      Type: "ITBD",
    },
    MerchantDetails: { MerchantName: desc, MerchantCategoryCode: "1711" },
  };

  const raw = await authedFetch<{
    Data?: { Transaction?: Array<{
      TransactionId: string;
      AccountId: string;
      Amount: { Amount: string; Currency: string };
      CreditDebitIndicator: "Credit" | "Debit";
      Status: string;
      BookingDateTime: string;
      TransactionInformation?: string;
      MerchantDetails?: { MerchantName?: string };
    }> };
  }>(`/accounts/${accountId}/transactions`, {
    method: "POST",
    body: JSON.stringify(body),
  });

  const t = raw?.Data?.Transaction?.[0];
  return {
    TransactionId: t?.TransactionId ?? `tx-${randomDigits(8)}`,
    AccountId: accountId,
    Amount: { Amount: String(amt), Currency: "GBP" },
    CreditDebitIndicator: "Credit",
    Status: "PDNG",
    BookingDateTime: new Date().toISOString(),
    TransactionInformation: desc,
    MerchantDetails: t?.MerchantDetails ?? { MerchantName: desc },
  };
}
