import { createServerFn } from "@tanstack/react-start";
import { getAdminDb } from "./db";
import { readMigrations } from "./migrate";

type TableCheck = { table: string; exists: boolean };
type SetupStatus = {
  tables: TableCheck[];
  allExist: boolean;
  hasServiceKey: boolean;
  hasMgmtKey: boolean;
  projectRef: string;
};

const REQUIRED_TABLES = [
  "linked_accounts",
  "bank_tokens",
  "account_balances",
  "bank_transactions",
  "savings_goals",
  "notifications",
  "budgets",
  "payments",
  "workflows",
  "rules",
];

export const checkSetup = createServerFn({ method: "GET" }).handler(async (): Promise<SetupStatus> => {
  const db = await getAdminDb();
  const hasServiceKey = !!db;

  if (!db) {
    return {
      tables: REQUIRED_TABLES.map((t) => ({ table: t, exists: false })),
      allExist: false,
      hasServiceKey: false,
      hasMgmtKey: !!process.env.SUPABASE_MANAGEMENT_API_KEY,
      projectRef: process.env.SUPABASE_PROJECT_ID ?? "",
    };
  }

  const results: TableCheck[] = [];
  const sdb = db as any;
  for (const table of REQUIRED_TABLES) {
    try {
      await sdb.from(table).select("count", { count: "exact", head: true });
      results.push({ table, exists: true });
    } catch {
      results.push({ table, exists: false });
    }
  }

  return {
    tables: results,
    allExist: results.every((r) => r.exists),
    hasServiceKey: true,
    hasMgmtKey: !!process.env.SUPABASE_MANAGEMENT_API_KEY,
    projectRef: process.env.SUPABASE_PROJECT_ID ?? "",
  };
});

export const getMigrationSql = createServerFn({ method: "GET" }).handler(async () => {
  return readMigrations();
});

type MigrateResult = { success: boolean; executed: number; total: number; errors: string[]; message: string };

async function runViaMgmtApi(migrations: { name: string; sql: string }[], mgmtKey: string, ref: string): Promise<MigrateResult> {
  const errors: string[] = [];
  for (const m of migrations) {
    try {
      const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/sql`, {
        method: "POST",
        headers: { Authorization: `Bearer ${mgmtKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ query: m.sql }),
      });
      if (!res.ok) errors.push(`${m.name}: HTTP ${res.status} — ${await res.text()}`);
    } catch (e) {
      errors.push(`${m.name}: ${(e as Error).message}`);
    }
  }
  return { success: errors.length === 0, executed: migrations.length - errors.length, total: migrations.length, errors, message: errors.length ? "Some migrations failed" : "All migrations applied via Management API" };
}

async function runViaSqlEndpoint(migrations: { name: string; sql: string }[], supabaseUrl: string, serviceKey: string): Promise<MigrateResult> {
  const errors: string[] = [];
  for (const m of migrations) {
    try {
      const res = await fetch(`${supabaseUrl}/rest/v1/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/sql",
        },
        body: m.sql,
      });
      if (!res.ok && res.status !== 200) {
        const text = await res.text();
        errors.push(`${m.name}: HTTP ${res.status} — ${text}`);
      }
    } catch (e) {
      errors.push(`${m.name}: ${(e as Error).message}`);
    }
  }
  return { success: errors.length === 0, executed: migrations.length - errors.length, total: migrations.length, errors, message: errors.length ? "Some SQL endpoint migrations failed" : "All migrations applied via SQL endpoint" };
}

async function runViaRpc(migrations: { name: string; sql: string }[], supabaseUrl: string, serviceKey: string): Promise<MigrateResult> {
  const { createClient } = await import("@supabase/supabase-js");
  const db = createClient(supabaseUrl, serviceKey);
  const errors: string[] = [];
  for (const m of migrations) {
    try {
      await (db as any).rpc("exec_sql", { query: m.sql });
    } catch (e) {
      errors.push(`${m.name}: ${(e as Error).message}`);
    }
  }
  return { success: errors.length === 0, executed: migrations.length - errors.length, total: migrations.length, errors, message: errors.length ? "Some RPC migrations failed" : "All migrations applied via RPC" };
}

export const autoMigrate = createServerFn({ method: "POST" }).handler(async (): Promise<MigrateResult> => {
  const migrations = readMigrations();
  const mgmtKey = process.env.SUPABASE_MANAGEMENT_API_KEY || "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const supabaseUrl = process.env.SUPABASE_URL || "";
  const projectRef = process.env.SUPABASE_PROJECT_ID || "";

  if (mgmtKey) return runViaMgmtApi(migrations, mgmtKey, projectRef);
  if (serviceKey && supabaseUrl) {
    const r1 = await runViaSqlEndpoint(migrations, supabaseUrl, serviceKey);
    if (r1.success) return r1;
    return runViaRpc(migrations, supabaseUrl, serviceKey);
  }
  return { success: false, executed: 0, total: migrations.length, errors: [], message: "No API key available — run SQL manually in Supabase Dashboard > SQL Editor" };
});
