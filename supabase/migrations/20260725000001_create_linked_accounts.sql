-- Migration: Create linked_accounts and bank_tokens tables
-- Description: Store bank accounts linked by users and encrypted OBIE tokens

-- ============================================================
-- Table: linked_accounts
-- Stores bank accounts that users have linked via OBIE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.linked_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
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

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_linked_accounts_user_id ON public.linked_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_linked_accounts_bank_account_id ON public.linked_accounts(bank_account_id);
CREATE INDEX IF NOT EXISTS idx_linked_accounts_status ON public.linked_accounts(status);
CREATE INDEX IF NOT EXISTS idx_linked_accounts_user_status ON public.linked_accounts(user_id, status);

-- Enable Row Level Security
ALTER TABLE public.linked_accounts ENABLE ROW LEVEL SECURITY;

-- RLS: Users can only see their own linked accounts
DROP POLICY IF EXISTS "Users can view their own accounts" ON public.linked_accounts;
CREATE POLICY "Users can view their own accounts"
    ON public.linked_accounts
    FOR SELECT
    USING (auth.uid() = user_id);

-- RLS: Users can insert their own accounts
DROP POLICY IF EXISTS "Users can insert their own accounts" ON public.linked_accounts;
CREATE POLICY "Users can insert their own accounts"
    ON public.linked_accounts
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- RLS: Users can update their own accounts
DROP POLICY IF EXISTS "Users can update their own accounts" ON public.linked_accounts;
CREATE POLICY "Users can update their own accounts"
    ON public.linked_accounts
    FOR UPDATE
    USING (auth.uid() = user_id);

-- RLS: Users can delete their own accounts
DROP POLICY IF EXISTS "Users can delete their own accounts" ON public.linked_accounts;
CREATE POLICY "Users can delete their own accounts"
    ON public.linked_accounts
    FOR DELETE
    USING (auth.uid() = user_id);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_linked_accounts_updated_at()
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
    EXECUTE FUNCTION public.update_linked_accounts_updated_at();


-- ============================================================
-- Table: bank_tokens
-- Stores encrypted OBIE tokens for per-user bank authentication
-- ============================================================
CREATE TABLE IF NOT EXISTS public.bank_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    access_token_encrypted TEXT NOT NULL,
    refresh_token_encrypted TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    token_type TEXT NOT NULL DEFAULT 'Bearer',
    scope TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_bank_tokens_user_id ON public.bank_tokens(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bank_tokens_user_unique ON public.bank_tokens(user_id);

-- Enable RLS
ALTER TABLE public.bank_tokens ENABLE ROW LEVEL SECURITY;

-- RLS: Users can view their own tokens
DROP POLICY IF EXISTS "Users can view their own tokens" ON public.bank_tokens;
CREATE POLICY "Users can view their own tokens"
    ON public.bank_tokens
    FOR SELECT
    USING (auth.uid() = user_id);

-- RLS: Users can insert their own tokens
DROP POLICY IF EXISTS "Users can insert their own tokens" ON public.bank_tokens;
CREATE POLICY "Users can insert their own tokens"
    ON public.bank_tokens
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- RLS: Users can update their own tokens
DROP POLICY IF EXISTS "Users can update their own tokens" ON public.bank_tokens;
CREATE POLICY "Users can update their own tokens"
    ON public.bank_tokens
    FOR UPDATE
    USING (auth.uid() = user_id);

-- Trigger for updated_at
DROP TRIGGER IF EXISTS trigger_bank_tokens_updated_at ON public.bank_tokens;
CREATE TRIGGER trigger_bank_tokens_updated_at
    BEFORE UPDATE ON public.bank_tokens
    FOR EACH ROW
    EXECUTE FUNCTION public.update_linked_accounts_updated_at();
