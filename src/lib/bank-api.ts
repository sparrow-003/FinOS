// Bank API Client — OBIE-compliant mock bank sandbox
// Uses password grant with Basic auth (client_secret_basic) for OAuth2

const DOMAIN = () => process.env.BANK_API_DOMAIN ?? "obiebank-sbx.banfico.io";
const TENANT = () => process.env.BANK_API_TENANT ?? "provider";
const CLIENT_ID = () => process.env.BANK_CLIENT_ID ?? "corebank-spa";
const CLIENT_SECRET = () => process.env.BANK_CLIENT_SECRET ?? "corebank-spa-password";
const USERNAME = () => process.env.BANK_USERNAME ?? "";
const PASSWORD = () => process.env.BANK_PASSWORD ?? "";

// In-memory token cache (server-side only)
let cachedToken: {
  access_token: string;
  refresh_token: string;
  expires_at: number;
} | null = null;

/** Base64-encode credentials for Basic auth */
function basicAuthHeader(clientId: string, clientSecret: string): string {
  const raw = `${clientId}:${clientSecret}`;
  return `Basic ${Buffer.from(raw, "utf-8").toString("base64")}`;
}

/** Try password grant, fall back to client_credentials if username/password are empty */
async function tryPasswordGrant(
  url: string,
  clientId: string,
  clientSecret: string,
): Promise<{ access_token: string; refresh_token?: string; expires_in?: number } | null> {
  const username = USERNAME();
  const password = PASSWORD();
  if (!username && !password) return null;

  const body = new URLSearchParams();
  body.set("grant_type", "password");
  body.set("username", username);
  body.set("password", password);

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: basicAuthHeader(clientId, clientSecret),
    },
    body,
  });

  if (!res.ok) return null;
  return res.json();
}

/** Try client_credentials grant (works for many sandboxes with just client_id/secret) */
async function tryClientCredentialsGrant(
  url: string,
  clientId: string,
  clientSecret: string,
): Promise<{ access_token: string; refresh_token?: string; expires_in?: number } | null> {
  const body = new URLSearchParams();
  body.set("grant_type", "client_credentials");

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: basicAuthHeader(clientId, clientSecret),
    },
    body,
  });

  if (!res.ok) return null;
  return res.json();
}

/** Authenticate with the bank sandbox */
export async function getBankToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expires_at) {
    return cachedToken.access_token;
  }

  const url = `https://auth.${DOMAIN()}/auth/realms/${TENANT()}/protocol/openid-connect/token`;
  const clientId = CLIENT_ID();
  const clientSecret = CLIENT_SECRET();

  let data: { access_token: string; refresh_token?: string; expires_in?: number } | null = null;

  data = await tryPasswordGrant(url, clientId, clientSecret);
  if (!data) {
    data = await tryClientCredentialsGrant(url, clientId, clientSecret);
  }

  if (!data || !data.access_token) {
    throw new Error(
      "Bank auth failed — no valid credentials configured.\n" +
        "Set BANK_USERNAME and BANK_PASSWORD in .env (password grant),\n" +
        "or ensure the client credentials grant works with your sandbox.",
    );
  }

  cachedToken = {
    access_token: data.access_token,
    refresh_token: data.refresh_token ?? "",
    expires_at: Date.now() + (data.expires_in ?? 300) * 1000 - 30000,
  };

  return cachedToken.access_token;
}

/** Attempt to refresh the token (uses refresh_token if available) */
export async function refreshBankToken(): Promise<string> {
  if (!cachedToken?.refresh_token) {
    // No refresh token — do a fresh login
    cachedToken = null;
    return getBankToken();
  }

  const url = `https://auth.${DOMAIN()}/auth/realms/${TENANT()}/protocol/openid-connect/token`;
  const clientId = CLIENT_ID();
  const clientSecret = CLIENT_SECRET();

  const body = new URLSearchParams();
  body.set("grant_type", "refresh_token");
  body.set("refresh_token", cachedToken.refresh_token);

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: basicAuthHeader(clientId, clientSecret),
    },
    body,
  });

  if (!res.ok) {
    // Refresh failed — force re-auth
    cachedToken = null;
    return getBankToken();
  }

  const data = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  };

  cachedToken = {
    access_token: data.access_token,
    refresh_token: data.refresh_token ?? cachedToken.refresh_token,
    expires_at: Date.now() + (data.expires_in ?? 300) * 1000 - 30000,
  };

  return cachedToken.access_token;
}

const BASE = () => `https://core-api.${DOMAIN()}/api/obie-aisp/v4.0`;

/** Generic API helper with retry on 401 */
async function api<T>(path: string, init?: RequestInit, retries = 1): Promise<T> {
  const token = await getBankToken();
  const url = `${BASE()}${path}`;

  const res = await fetch(url, {
    ...init,
    headers: {
      accept: "application/json, text/plain, */*",
      "content-type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init?.headers,
    },
  });

  if (res.status === 401 && retries > 0) {
    // Token might be expired — refresh and retry once
    await refreshBankToken();
    return api<T>(path, init, 0);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Bank API error ${res.status} ${path}: ${text}`);
  }

  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Random helpers
// ---------------------------------------------------------------------------
function randomDigits(length: number): string {
  let result = "";
  for (let i = 0; i < length; i++) {
    result += Math.floor(Math.random() * 10);
  }
  return result;
}

const NICKNAMES = ["Savings", "Rainy Day", "Bills", "Holiday Fund", "Everyday", "Emergency"];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export type BankAccount = {
  accountId: string;
  nickname: string;
  status: string;
  currency: string;
  balance: number;
  identification: string;
  name: string;
  typeCode: string;
  bankName: string;
};

export type BankTransaction = {
  transactionId: string;
  amount: number;
  currency: string;
  creditDebitIndicator: string;
  status: string;
  bookingDateTime: string;
  transactionInformation: string;
  merchantName: string;
};

// ---------------------------------------------------------------------------
// Account operations
// ---------------------------------------------------------------------------
export async function createBankAccount(nickname?: string): Promise<BankAccount> {
  const now = new Date().toISOString();
  const identification = randomDigits(14);
  const secondaryId = randomDigits(5);
  const balance = (Math.random() * 5000).toFixed(2);
  const chosenNickname = nickname ?? NICKNAMES[Math.floor(Math.random() * NICKNAMES.length)];

  const body = {
    Nickname: chosenNickname,
    StatusUpdateDateTime: now,
    OpeningDate: now,
    Status: "Enabled",
    AccountCategory: "Personal",
    AccountTypeCode: "CACC",
    Balance: balance,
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

  const raw = (await api("/accounts", {
    method: "POST",
    body: JSON.stringify(body),
  })) as {
    Data?: { Account?: Array<{ AccountId: string }> };
  };

  const accountId = raw?.Data?.Account?.[0]?.AccountId ?? `sim-${randomDigits(8)}`;

  return {
    accountId,
    nickname: chosenNickname,
    status: "Enabled",
    currency: "GBP",
    balance: Number.parseFloat(balance),
    identification,
    name: chosenNickname,
    typeCode: "CACC",
    bankName: "Mock Bank (OBIE)",
  };
}

export async function getBankAccounts(): Promise<BankAccount[]> {
  const raw = (await api("/accounts?type=domestic")) as {
    Data?: { Account?: Array<Record<string, unknown>> };
  };

  const list = raw?.Data?.Account ?? [];

  return list.map((a: Record<string, unknown>) => {
    const account = (a.Account as Array<Record<string, unknown>> | undefined)?.[0];
    return {
      accountId: String(a.AccountId ?? ""),
      nickname: String(a.Nickname ?? ""),
      status: String(a.Status ?? ""),
      currency: String(a.Currency ?? "GBP"),
      balance: Number.parseFloat(String(a.Balance ?? "0")),
      identification: String(account?.Identification ?? ""),
      name: String(account?.Name ?? ""),
      typeCode: String(a.AccountTypeCode ?? ""),
      bankName: "Mock Bank (OBIE)",
    };
  });
}

export async function getBankAccountBalance(accountId: string): Promise<{
  amount: number;
  currency: string;
  creditDebitIndicator: string;
}> {
  const raw = (await api(`/accounts/${accountId}/balances`)) as {
    Data?: {
      Balance?: Array<{
        Amount?: { Amount: string; Currency: string };
        CreditDebitIndicator: string;
      }>;
    };
  };

  const b = raw?.Data?.Balance?.[0];
  return {
    amount: Number.parseFloat(b?.Amount?.Amount ?? "0"),
    currency: b?.Amount?.Currency ?? "GBP",
    creditDebitIndicator: b?.CreditDebitIndicator ?? "Credit",
  };
}

// ---------------------------------------------------------------------------
// Transaction operations
// ---------------------------------------------------------------------------
export async function createBankTransaction(
  accountId: string,
  overrides?: { amount?: number; info?: string },
): Promise<BankTransaction> {
  const amount = overrides?.amount ?? Number.parseFloat((Math.random() * 500).toFixed(2));
  const info =
    overrides?.info ??
    [
      "Grocery shopping",
      "Restaurant payment",
      "Online subscription",
      "Utility bill",
      "Gas station",
    ][Math.floor(Math.random() * 5)];

  const body = {
    TransactionReference: `Ref ${randomDigits(12)}`,
    Amount: { Amount: String(amount), Currency: "GBP" },
    CreditDebitIndicator: "Credit",
    Status: "PDNG",
    BookingDateTime: new Date().toISOString(),
    ValueDateTime: new Date().toISOString(),
    TransactionInformation: info,
    BankTransactionCode: {
      Code: "IssuedCreditTransfer",
      SubCode: "AutomaticTransfer",
    },
    ProprietaryBankTransactionCode: { Code: "Transfer", Issuer: "CoreBank" },
    Balance: {
      Amount: {
        Amount: String((Math.random() * 5000).toFixed(2)),
        Currency: "GBP",
      },
      CreditDebitIndicator: "Credit",
      Type: "ITBD",
    },
    MerchantDetails: {
      MerchantName: info,
      MerchantCategoryCode: "1711",
    },
  };

  const raw = (await api(`/accounts/${accountId}/transactions`, {
    method: "POST",
    body: JSON.stringify(body),
  })) as Record<string, unknown>;

  const tx = (raw?.Data as Record<string, unknown> | undefined)?.Transaction as
    Array<Record<string, unknown>> | undefined;
  const firstTx = tx?.[0];

  return {
    transactionId: String(firstTx?.TransactionId ?? `tx-${randomDigits(8)}`),
    amount,
    currency: "GBP",
    creditDebitIndicator: "Credit",
    status: "PDNG",
    bookingDateTime: new Date().toISOString(),
    transactionInformation: info,
    merchantName: info,
  };
}

export async function getBankAccountTransactions(accountId: string): Promise<BankTransaction[]> {
  const raw = (await api(`/accounts/${accountId}/transactions`)) as {
    Data?: { Transaction?: Array<Record<string, unknown>> };
  };

  const list = raw?.Data?.Transaction ?? [];

  return list.map((t: Record<string, unknown>) => {
    const amt = (t.Amount as Record<string, unknown> | undefined)?.Amount as string | undefined;
    const merchant = (t.MerchantDetails as Record<string, unknown> | undefined)?.MerchantName as
      string | undefined;
    return {
      transactionId: String(t.TransactionId ?? ""),
      amount: Number.parseFloat(String(amt ?? "0")),
      currency: "GBP",
      creditDebitIndicator: String(t.CreditDebitIndicator ?? "Credit"),
      status: String(t.Status ?? ""),
      bookingDateTime: String(t.BookingDateTime ?? ""),
      transactionInformation: String(t.TransactionInformation ?? ""),
      merchantName: merchant ?? String(t.TransactionInformation ?? ""),
    };
  });
}
