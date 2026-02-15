
-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  default_account_size NUMERIC NOT NULL DEFAULT 10000,
  default_risk_percent NUMERIC NOT NULL DEFAULT 1,
  preferred_pairs TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create trades table
CREATE TABLE public.trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pair TEXT NOT NULL,
  session TEXT NOT NULL,
  trade_date DATE NOT NULL DEFAULT CURRENT_DATE,
  trade_time TIME,
  direction TEXT NOT NULL,
  strategy TEXT NOT NULL,
  entry_type TEXT,
  narrative_strength TEXT,
  htf_bias_respected BOOLEAN,
  account_size NUMERIC NOT NULL DEFAULT 10000,
  risk_percent NUMERIC NOT NULL DEFAULT 1,
  stop_loss_pips NUMERIC,
  position_size NUMERIC,
  result_r NUMERIC,
  pnl NUMERIC,
  valid_setup BOOLEAN,
  followed_plan BOOLEAN,
  emotion_before TEXT,
  emotion_during TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own trades" ON public.trades FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trades" ON public.trades FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trades" ON public.trades FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trades" ON public.trades FOR DELETE USING (auth.uid() = user_id);

-- Create daily_narratives table
CREATE TABLE public.daily_narratives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  narrative_date DATE NOT NULL DEFAULT CURRENT_DATE,
  htf_narrative TEXT,
  external_liquidity TEXT,
  internal_liquidity TEXT,
  premium_discount_zones TEXT,
  london_expectations TEXT,
  newyork_expectations TEXT,
  crt_expectations TEXT,
  likely_purge_time TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, narrative_date)
);

ALTER TABLE public.daily_narratives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own daily narratives" ON public.daily_narratives FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own daily narratives" ON public.daily_narratives FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own daily narratives" ON public.daily_narratives FOR UPDATE USING (auth.uid() = user_id);

-- Create weekly_narratives table
CREATE TABLE public.weekly_narratives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  htf_story TEXT,
  weekly_draw_on_liquidity TEXT,
  best_trades TEXT,
  worst_trades TEXT,
  psychological_review TEXT,
  emotional_patterns TEXT,
  action_plan TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, week_start)
);

ALTER TABLE public.weekly_narratives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own weekly narratives" ON public.weekly_narratives FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own weekly narratives" ON public.weekly_narratives FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own weekly narratives" ON public.weekly_narratives FOR UPDATE USING (auth.uid() = user_id);

-- Create checklists table
CREATE TABLE public.checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  checklist_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'not_started',
  items JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, checklist_date)
);

ALTER TABLE public.checklists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own checklists" ON public.checklists FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checklists" ON public.checklists FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own checklists" ON public.checklists FOR UPDATE USING (auth.uid() = user_id);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_trades_updated_at BEFORE UPDATE ON public.trades FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_daily_narratives_updated_at BEFORE UPDATE ON public.daily_narratives FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_weekly_narratives_updated_at BEFORE UPDATE ON public.weekly_narratives FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_checklists_updated_at BEFORE UPDATE ON public.checklists FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
