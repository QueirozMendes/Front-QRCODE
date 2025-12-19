-- Tabela de campanhas
CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'draft')),
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  total_scans INTEGER DEFAULT 0,
  total_leads INTEGER DEFAULT 0,
  conversion_rate DECIMAL(5,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

-- Policies para campaigns
CREATE POLICY "campaigns_select_own" ON public.campaigns FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "campaigns_insert_own" ON public.campaigns FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "campaigns_update_own" ON public.campaigns FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "campaigns_delete_own" ON public.campaigns FOR DELETE 
  USING (auth.uid() = user_id);
