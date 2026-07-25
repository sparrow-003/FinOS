-- Migration: give rules and workflows a structured config
--
-- Both tables stored only free text ("amount > 200"), so the app had to re-parse
-- its own sentences and nothing could actually execute. `config` holds the typed
-- {conditions, logic, actions, trigger} structure from src/lib/automation/schema.ts.
-- The existing text columns stay as the human-readable summary, so old rows keep
-- rendering and nothing has to be migrated up front.

ALTER TABLE public.rules ADD COLUMN IF NOT EXISTS config JSONB;
ALTER TABLE public.workflows ADD COLUMN IF NOT EXISTS config JSONB;

-- Run history, so "3 runs" can be opened up into what each run actually did.
CREATE TABLE IF NOT EXISTS public.workflow_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    workflow_id UUID NOT NULL REFERENCES public.workflows(id) ON DELETE CASCADE,
    fired BOOLEAN NOT NULL DEFAULT false,
    reason TEXT,
    matched INTEGER NOT NULL DEFAULT 0,
    effects JSONB,
    dry_run BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workflow_runs_workflow ON public.workflow_runs(workflow_id, created_at DESC);

ALTER TABLE public.workflow_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own workflow runs"
    ON public.workflow_runs
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage workflow runs"
    ON public.workflow_runs
    USING (true)
    WITH CHECK (true);
