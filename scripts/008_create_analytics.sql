-- Tabela de Analytics (Métricas financeiras)
CREATE TABLE IF NOT EXISTS public.analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES public.qrcodes(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  revenue DECIMAL(10,2) DEFAULT 0,
  cost DECIMAL(10,2) DEFAULT 0,
  profit DECIMAL(10,2) DEFAULT 0,
  roi DECIMAL(5,2) DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, qrcode_id, campaign_id, date)
);

ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;

-- Policies para analytics
CREATE POLICY "analytics_select_own" ON public.analytics FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "analytics_insert_own" ON public.analytics FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "analytics_update_own" ON public.analytics FOR UPDATE 
  USING (auth.uid() = user_id);
