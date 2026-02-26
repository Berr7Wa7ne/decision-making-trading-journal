
-- Add profile fields for Settings Profile section
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS full_name text,
ADD COLUMN IF NOT EXISTS timezone text DEFAULT 'UTC',
ADD COLUMN IF NOT EXISTS experience_level text DEFAULT 'Beginner',
ADD COLUMN IF NOT EXISTS preferred_currency text DEFAULT 'USD';
