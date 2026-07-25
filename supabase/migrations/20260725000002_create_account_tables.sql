-- Migration: Create account_balances and bank_transactions tables
-- Description: Store synced balances and transaction history from OBIE

CREATE TABLE IF NOT EXISTS public.account_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id TEXT NOT NULL REFERENCES public.linked_accounts(obie_account_id) ON DELETE CASCADE,
    current_balance NUMERIC NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'GBP',
    credit_debit_indicator TEXT NOT NULL DEFAULT 'Credit',
    last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_account_balances_account_id ON public.account_balances(account_id);

ALTER TABLE public.account_balances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own balances"
    ON public.account_balances FOR SELECT
    USING (
        account_id IN (
            SELECT obie_account_id FROM public.linked_accounts WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Service role can manage balances"
    ON public.account_balances
    USING (true)
    WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.bank_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    obie_transaction_id TEXT NOT NULL,
    account_id TEXT NOT NULL REFERENCES public.linked_accounts(obie_account_id) ON DELETE CASCADE,
    amount NUMERIC NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'GBP',
    merchant TEXT,
    description TEXT,
    credit_debit_indicator TEXT NOT NULL DEFAULT 'Credit',
    transaction_date TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'Booked',
    category TEXT DEFAULT 'general',
    risk_score NUMERIC DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_bank_transactions_obie_id ON public.bank_transactions(obie_transaction_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_account_id ON public.bank_transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_date ON public.bank_transactions(transaction_date DESC);

ALTER TABLE public.bank_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own transactions"
    ON public.bank_transactions FOR SELECT
    USING (
        account_id IN (
            SELECT obie_account_id FROM public.linked_accounts WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Service role can manage transactions"
    ON public.bank_transactions
    USING (true)
    WITH CHECK (true);
