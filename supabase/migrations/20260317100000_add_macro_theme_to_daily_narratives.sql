-- Add macro_theme column to daily_narratives
ALTER TABLE public.daily_narratives
  ADD COLUMN IF NOT EXISTS macro_theme text;
