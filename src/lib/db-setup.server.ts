import { createServerFn } from "@tanstack/react-start";

const MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS public.linked_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    bank_account_id TEXT NOT NULL,
    nickname TEXT,
    account_type TEXT NOT NULL DEFAULT 'checking',
    currency TEXT NOT NULL DEFAULT 'GBP',
    balance NUMERIC NOT NULL DEFAULT 0,
    bank_name TEXT,
    identification TEXT,
    last_four TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_linked_accounts_user_id ON public.linked_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_linked_accounts_bank_account_id ON public.linked_accounts(bank_account_id);
CREATE INDEX IF NOT EXISTS idx_linked_accounts_status ON public.linked_accounts(status);
CREATE INDEX IF NOT EXISTS idx_linked_accounts_user_status ON public.linked_accounts(user_id, status);

ALTER TABLE public.linked_accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own accounts" ON public.linked_accounts;
CREATE POLICY "Users can view their own accounts"
    ON public.linked_accounts FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own accounts" ON public.linked_accounts;
CREATE POLICY "Users can insert their own accounts"
    ON public.linked_accounts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own accounts" ON public.linked_accounts;
CREATE POLICY "Users can update their own accounts"
    ON public.linked_accounts FOR UPDATE
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own accounts" ON public.linked_accounts;
CREATE POLICY "Users can delete their own accounts"
    ON public.linked_accounts FOR DELETE
    USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_linked_accounts_updated_at ON public.linked_accounts;
CREATE TRIGGER trigger_linked_accounts_updated_at
    BEFORE UPDATE ON public.linked_accounts
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.bank_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    access_token_encrypted TEXT NOT NULL,
    refresh_token_encrypted TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    token_type TEXT NOT NULL DEFAULT 'Bearer',
    scope TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bank_tokens_user_id ON public.bank_tokens(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bank_tokens_user_unique ON public.bank_tokens(user_id);

ALTER TABLE public.bank_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own tokens" ON public.bank_tokens;
CREATE POLICY "Users can view their own tokens"
    ON public.bank_tokens FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own tokens" ON public.bank_tokens;
CREATE POLICY "Users can insert their own tokens"
    ON public.bank_tokens FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own tokens" ON public.bank_tokens;
CREATE POLICY "Users can update their own tokens"
    ON public.bank_tokens FOR UPDATE
    USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS trigger_bank_tokens_updated_at ON public.bank_tokens;
CREATE TRIGGER trigger_bank_tokens_updated_at
    BEFORE UPDATE ON public.bank_tokens
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
`;

export type SetupResult = {
  success: boolean;
  message: string;
  details?: string[];
};

async function tryAdminClient(sql: string): Promise<{ success: boolean; message: string }> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (!supabaseAdmin) return { success: false, message: "supabaseAdmin client not available" };

    const { error } = await (
      supabaseAdmin.rpc as unknown as (
        fn: string,
        args: Record<string, unknown>,
      ) => Promise<{ error: { message: string } | null }>
    )("exec_sql", { query: sql });
    if (error) return { success: false, message: `rpc exec_sql failed: ${error.message}` };
    return { success: true, message: "SQL executed via supabaseAdmin.rpc" };
  } catch {
    return { success: false, message: "supabaseAdmin.rpc not available" };
  }
}

async function tryRestApi(
  sql: string,
  key: string,
  label: string,
): Promise<{ success: boolean; message: string }> {
  const SUPABASE_URL = process.env.SUPABASE_URL;
  if (!SUPABASE_URL) return { success: false, message: "SUPABASE_URL not set" };

  const endpoints = [
    { url: `${SUPABASE_URL}/rest/v1/rpc/exec_sql`, body: { query: sql } },
    { url: `${SUPABASE_URL}/v1/pg/query`, body: { query: sql } },
  ];

  for (const ep of endpoints) {
    try {
      const res = await fetch(ep.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          apikey: key,
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify(ep.body),
      });
      if (res.ok) {
        return { success: true, message: `SQL executed via ${ep.url}` };
      }
    } catch {
      continue;
    }
  }

  return { success: false, message: `All REST endpoints failed with ${label}` };
}

export const setupDatabase = createServerFn({ method: "POST" }).handler(
  async (): Promise<SetupResult> => {
    const details: string[] = [];
    const SUPABASE_URL = process.env.SUPABASE_URL;
    const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

    // Strategy 1: Use supabaseAdmin client (service role key)
    if (SERVICE_KEY) {
      details.push("Trying supabaseAdmin client...");
      const result = await tryAdminClient(MIGRATION_SQL);
      if (result.success) {
        details.push(result.message);
        return { success: true, message: "Database setup complete — tables created.", details };
      }
      details.push(result.message);
    }

    // Strategy 2: REST API with service role key
    if (SERVICE_KEY) {
      details.push("Trying REST API with service role key...");
      const result = await tryRestApi(MIGRATION_SQL, SERVICE_KEY, "service_role");
      if (result.success) {
        details.push(result.message);
        return { success: true, message: "Database setup complete — tables created.", details };
      }
      details.push(result.message);
    }

    // Strategy 3: REST API with publishable key (limited)
    if (PUBLISHABLE_KEY && PUBLISHABLE_KEY.startsWith("sb_secret_")) {
      details.push("Trying REST API with secret key...");
      const result = await tryRestApi(MIGRATION_SQL, PUBLISHABLE_KEY, "secret");
      if (result.success) {
        details.push(result.message);
        return { success: true, message: "Database setup complete — tables created.", details };
      }
      details.push(result.message);
    }

    return {
      success: false,
      message: "Could not create tables automatically.",
      details: [
        "To set up the database, add your Supabase service role or secret key to .env:",
        "",
        `  SUPABASE_SERVICE_ROLE_KEY="your_service_role_key_here"`,
        "",
        "Get it from: https://supabase.com/dashboard/project/qpzkmczxhzsypdpmnlet/settings/api",
        "",
        "Or run the migration SQL manually in Supabase SQL Editor:",
        "  1. Go to https://supabase.com/dashboard/project/qpzkmczxhzsypdpmnlet/sql",
        "  2. Paste and run the SQL below:",
        "",
        ...MIGRATION_SQL.trim()
          .split("\n")
          .map((l) => `  ${l}`),
      ],
    };
  },
);
