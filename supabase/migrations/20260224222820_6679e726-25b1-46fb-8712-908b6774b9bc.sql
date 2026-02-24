
-- Add pairs_in_focus to daily_narratives for the "Pairs in Focus Today" feature
ALTER TABLE public.daily_narratives ADD COLUMN IF NOT EXISTS pairs_in_focus text[] DEFAULT '{}'::text[];

-- Add metric_card_order to profiles for user-customisable metric card ordering
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS metric_card_order text[] DEFAULT NULL;
