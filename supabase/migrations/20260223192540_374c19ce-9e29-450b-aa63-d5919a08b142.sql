
-- ==========================================
-- TRADES: Add missing columns per SRS
-- ==========================================
ALTER TABLE public.trades
  ADD COLUMN IF NOT EXISTS entry_quality text,
  ADD COLUMN IF NOT EXISTS exit_quality text,
  ADD COLUMN IF NOT EXISTS is_missed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS missed_reason text,
  ADD COLUMN IF NOT EXISTS missed_outcome text,
  ADD COLUMN IF NOT EXISTS dollar_risk numeric,
  ADD COLUMN IF NOT EXISTS result text,
  ADD COLUMN IF NOT EXISTS narrative_id uuid;

-- ==========================================
-- DAILY_NARRATIVES: Add missing columns per SRS
-- ==========================================
ALTER TABLE public.daily_narratives
  ADD COLUMN IF NOT EXISTS htf_bias text,
  ADD COLUMN IF NOT EXISTS draw_on_liquidity text,
  ADD COLUMN IF NOT EXISTS timeframes_reviewed text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS ext_liq_above numeric,
  ADD COLUMN IF NOT EXISTS ext_liq_below numeric,
  ADD COLUMN IF NOT EXISTS premium_zone numeric,
  ADD COLUMN IF NOT EXISTS discount_zone numeric,
  ADD COLUMN IF NOT EXISTS crt_range text,
  ADD COLUMN IF NOT EXISTS crt_manipulation_dir text,
  ADD COLUMN IF NOT EXISTS crt_notes text,
  ADD COLUMN IF NOT EXISTS confidence integer;

-- ==========================================
-- WEEKLY_NARRATIVES: Add missing columns per SRS
-- ==========================================
ALTER TABLE public.weekly_narratives
  ADD COLUMN IF NOT EXISTS best_trade_id uuid,
  ADD COLUMN IF NOT EXISTS best_trade_notes text,
  ADD COLUMN IF NOT EXISTS worst_trade_id uuid,
  ADD COLUMN IF NOT EXISTS worst_trade_notes text,
  ADD COLUMN IF NOT EXISTS dominant_emotion text,
  ADD COLUMN IF NOT EXISTS emotions_affected boolean,
  ADD COLUMN IF NOT EXISTS emotions_explanation text,
  ADD COLUMN IF NOT EXISTS tilt_count integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tilt_description text,
  ADD COLUMN IF NOT EXISTS improvement_1 text,
  ADD COLUMN IF NOT EXISTS improvement_2 text,
  ADD COLUMN IF NOT EXISTS improvement_3 text,
  ADD COLUMN IF NOT EXISTS focus_rules text;

-- ==========================================
-- CHECKLISTS: Add completed_at column
-- ==========================================
ALTER TABLE public.checklists
  ADD COLUMN IF NOT EXISTS completed_at timestamptz;

-- ==========================================
-- INDEXES for performance
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_trades_user_date ON public.trades(user_id, trade_date);
CREATE INDEX IF NOT EXISTS idx_trades_user_session ON public.trades(user_id, session);
CREATE INDEX IF NOT EXISTS idx_daily_narratives_user_date ON public.daily_narratives(user_id, narrative_date);
