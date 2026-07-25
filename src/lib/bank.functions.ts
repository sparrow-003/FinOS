import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  getBankToken,
  createBankAccount,
  getBankAccounts,
  getBankAccountBalance,
  getBankAccountTransactions,
  createBankTransaction,
} from "./bank-api";
import type { Account } from "./finos-data";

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

function toAccount(b: Awaited<ReturnType<typeof createBankAccount>>, linkedId: string): Account {
  return {
    id: linkedId,
    bank: b.bankName,
    name: b.nickname,
    last4: b.identification.slice(-4),
    type: ACCOUNT_TYPE_MAP[b.typeCode] ?? "checking",
    balance: b.balance,
    color: nextColor(),
  };
}

/**
 * Safe access to supabaseAdmin — returns null if the service role key is not configured.
 * This allows the app to work in development without Supabase admin credentials.
 */
async function getDb() {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return supabaseAdmin;
  } catch {
    return null;
  }
}

/**
 * Get the current user ID from the request context.
 * Falls back to a demo user ID for development.
 */
function getUserId(): string {
  try {
    // In production, this would come from the auth middleware
    // For now, use a deterministic demo user
    return process.env.DEMO_USER_ID ?? "00000000-0000-0000-0000-000000000001";
  } catch {
    return "00000000-0000-0000-0000-000000000001";
  }
}

// ---------------------------------------------------------------------------
// linkBankAccount — create a bank account in the sandbox + persist to Supabase
// ---------------------------------------------------------------------------
export const linkBankAccount = createServerFn({ method: "POST" })
  .validator(
    z.object({
      nickname: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const token = await getBankToken();
    if (!token) throw new Error("Failed to authenticate with bank");

    const bankAcct = await createBankAccount(data.nickname);
    const userId = getUserId();
    const acct = toAccount(bankAcct, `bank-${bankAcct.accountId}`);

    // Persist to Supabase linked_accounts table
    const db = await getDb();
    if (db) {
      const { error: insertError } = await db.from("linked_accounts").insert({
        user_id: userId,
        bank_account_id: bankAcct.accountId,
        nickname: bankAcct.nickname,
        account_type: ACCOUNT_TYPE_MAP[bankAcct.typeCode] ?? "checking",
        currency: bankAcct.currency,
        balance: bankAcct.balance,
        bank_name: bankAcct.bankName,
        identification: bankAcct.identification,
        last_four: bankAcct.identification.slice(-4),
        status: "active",
      });

      if (insertError) {
        console.error("[bank.functions] Failed to persist linked account:", insertError);
      }
    } else {
      console.info(
        "[bank.functions] Supabase admin client not available — skipping DB persistence",
      );
    }

    return acct;
  });

// ---------------------------------------------------------------------------
// fetchLinkedAccounts — get all bank accounts from sandbox
// ---------------------------------------------------------------------------
export const fetchLinkedAccounts = createServerFn({ method: "GET" }).handler(async () => {
  const token = await getBankToken();
  if (!token) return [];

  const bankAccounts = await getBankAccounts();
  return bankAccounts.map((b, i) => {
    colorIndex = i;
    return toAccount(b, `bank-${b.accountId}`);
  });
});

// ---------------------------------------------------------------------------
// fetchAccountBalance — get balance for a specific account
// ---------------------------------------------------------------------------
export const fetchAccountBalance = createServerFn({ method: "GET" })
  .validator(z.object({ accountId: z.string() }))
  .handler(async ({ data }) => {
    return getBankAccountBalance(data.accountId.replace("bank-", ""));
  });

// ---------------------------------------------------------------------------
// fetchAccountTransactions — get transactions for a specific account
// ---------------------------------------------------------------------------
export const fetchAccountTransactions = createServerFn({ method: "GET" })
  .validator(z.object({ accountId: z.string() }))
  .handler(async ({ data }) => {
    const rawId = data.accountId.replace("bank-", "");
    const txs = await getBankAccountTransactions(rawId);
    return txs.map((t, i) => ({
      id: `btx-${i}`,
      date: t.bookingDateTime,
      accountId: data.accountId,
      merchant: t.merchantName || t.transactionInformation,
      category: "other" as const,
      amount: t.creditDebitIndicator === "Credit" ? t.amount : -t.amount,
      risk: 10,
      reasons: ["Verified bank transaction"],
    }));
  });

// ---------------------------------------------------------------------------
// createBankTx — create a new transaction in the sandbox
// ---------------------------------------------------------------------------
export const createBankTx = createServerFn({ method: "POST" })
  .validator(
    z.object({
      accountId: z.string(),
      amount: z.number().optional(),
      info: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const rawId = data.accountId.replace("bank-", "");
    return createBankTransaction(rawId, {
      amount: data.amount,
      info: data.info,
    });
  });

// ---------------------------------------------------------------------------
// testBankConnection — end-to-end test of the bank API
// ---------------------------------------------------------------------------
export const testBankConnection = createServerFn({ method: "GET" }).handler(async () => {
  const results: Array<{ step: string; status: string; detail?: string }> = [];

  // Step 1: Get token
  try {
    const token = await getBankToken();
    results.push({
      step: "getBankToken",
      status: "ok",
      detail: `Token obtained (${token.slice(0, 20)}...)`,
    });
  } catch (e) {
    results.push({
      step: "getBankToken",
      status: "error",
      detail: String(e),
    });
    return { success: false, results };
  }

  // Step 2: Create an account
  let accountId: string | null = null;
  try {
    const acct = await createBankAccount("Test Connection");
    accountId = acct.accountId;
    results.push({
      step: "createBankAccount",
      status: "ok",
      detail: `Account ${acct.accountId} created (${acct.nickname})`,
    });
  } catch (e) {
    results.push({
      step: "createBankAccount",
      status: "error",
      detail: String(e),
    });
    return { success: false, results };
  }

  // Step 3: List accounts
  try {
    const accounts = await getBankAccounts();
    results.push({
      step: "getBankAccounts",
      status: "ok",
      detail: `${accounts.length} account(s) found`,
    });
  } catch (e) {
    results.push({
      step: "getBankAccounts",
      status: "error",
      detail: String(e),
    });
  }

  // Step 4: Get transactions
  try {
    const txs = await getBankAccountTransactions(accountId!);
    results.push({
      step: "getBankAccountTransactions",
      status: "ok",
      detail: `${txs.length} transaction(s) found`,
    });
  } catch (e) {
    results.push({
      step: "getBankAccountTransactions",
      status: "error",
      detail: String(e),
    });
  }

  return { success: true, results };
});

// Re-export for convenience
export { getBankToken as refreshBankToken };
