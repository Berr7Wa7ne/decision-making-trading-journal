
-- Add onboarding and notification preference columns to profiles
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS onboarding_complete boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS welcome_banner_dismissed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS daily_reminder_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS daily_reminder_time time WITHOUT TIME ZONE DEFAULT '07:00',
  ADD COLUMN IF NOT EXISTS weekly_reminder_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS weekly_reminder_day text DEFAULT 'Friday',
  ADD COLUMN IF NOT EXISTS weekly_reminder_time time WITHOUT TIME ZONE DEFAULT '17:00';
