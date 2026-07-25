import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type LiveSnapshotResult =
  | { ok: true; live: true; fetchedAt: string; currency: string; accounts: any[]; transactions: any[]; scoredBy: "python" | "none"; warnings: string[] }
  | { ok: false; live: false; error: string };

/**
 * The app's single source of real data. Pages call this through
 * data-service hooks; mock data is only used when this returns ok:false.
 */
export const getBankSnapshot = createServerFn({ method: "GET" }).handler(async (): Promise<LiveSnapshotResult> => {
  try {
    const { fetchBankSnapshot } = await import("./bank-live");
    const snap = await fetchBankSnapshot();

    let transactions = snap.transactions;

    try {
      const { getAdminDb } = await import("./db");
      const supabase = (await getAdminDb()) as any;
      // No Supabase configured → nothing to merge, the bank data stands alone.
      if (!supabase) throw new Error("no database");
      const { data: payments } = await supabase
        .from("payments")
        .select("*")
        .order("created_at", { ascending: false });

      if (payments && payments.length > 0) {
        const manual = payments.map((p: any) => ({
          id: `manual-${p.id}`,
          accountId: p.from_account_id ?? snap.accounts[0]?.id ?? "manual",
          merchant: p.recipient,
          amount: -(p.amount ?? 0),
          category: (p as any).category ?? "payment",
          date: p.created_at?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
          risk: 0,
          isSubscription: false,
          reasons: [],
        }));
        transactions = [...manual, ...transactions];
      }
    } catch {
      // Supabase or payments table not available — return bank data as-is
    }

    return {
      ok: true,
      live: true,
      fetchedAt: snap.fetchedAt,
      currency: snap.currency,
      accounts: snap.accounts,
      transactions,
      scoredBy: snap.scoredBy,
      warnings: snap.warnings,
    };
  } catch (e) {
    const error = (e as Error).message;
    console.error("[bank-live] snapshot failed:", error);
    return { ok: false, live: false, error };
  }
});

/** Signs in against the bank's Keycloak with the credentials typed on the login page. */
export const bankLogin = createServerFn({ method: "POST" })
  .validator(z.object({ username: z.string().min(1), password: z.string().min(1) }))
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string; expiresIn?: number; accounts?: number }> => {
    const { loginWithCredentials } = await import("./banking/token-store");
    try {
      const result = await loginWithCredentials(data.username, data.password);
      return { ok: true, expiresIn: result.expiresIn, accounts: result.accounts };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  });

/**
 * Fills an account with realistic history via the bank's POST transactions API.
 * The records are created at the bank, so every page then reads them back through
 * the normal GET endpoints — nothing is stored locally.
 */
export const seedBankHistory = createServerFn({ method: "POST" })
  .validator(z.object({ accountId: z.string().optional(), months: z.number().min(1).max(12).optional() }))
  .handler(async ({ data }): Promise<{ ok: boolean; posted?: number; failed?: number; accountId?: string; error?: string }> => {
    try {
      const { seedTransactions } = await import("./bank-seed");
      let accountId = data.accountId?.replace(/^bank-/, "");

      if (!accountId) {
        // Default to the account that already has the most history.
        const { fetchBankSnapshot } = await import("./bank-live");
        const snap = await fetchBankSnapshot();
        const counts = new Map<string, number>();
        for (const t of snap.transactions) counts.set(t.accountId, (counts.get(t.accountId) ?? 0) + 1);
        const busiest = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? snap.accounts[0]?.id;
        if (!busiest) return { ok: false, error: "No accounts available to seed" };
        accountId = busiest.replace(/^bank-/, "");
      }

      const result = await seedTransactions(accountId, data.months ?? 6);
      return { ok: result.posted > 0, posted: result.posted, failed: result.failed, accountId, error: result.errors[0] };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  });

/** Credentials the login page's autofill button uses (server-held, never bundled). */
export const getDemoCredentials = createServerFn({ method: "GET" }).handler(async (): Promise<{ username: string; password: string; available: boolean }> => {
  const username = process.env.BANK_USERNAME ?? "";
  const password = process.env.BANK_PASSWORD ?? "";
  return { username, password, available: Boolean(username && password) };
});
