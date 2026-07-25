export const MIGRATIONS_DIR = join(process.cwd(), "supabase", "migrations");

export const MIGRATION_FILES = [
  "20260725000001_create_linked_accounts.sql",
  "20260725000002_create_account_tables.sql",
  "20260725000003_create_feature_tables.sql",
];

import { join } from "node:path";
import { readFileSync } from "node:fs";

export function readMigrations(): { name: string; sql: string }[] {
  return MIGRATION_FILES.map((f) => ({
    name: f,
    sql: readFileSync(join(MIGRATIONS_DIR, f), "utf-8"),
  }));
}
