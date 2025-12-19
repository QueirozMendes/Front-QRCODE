-- Tabela de Scans (Analytics)
CREATE TABLE IF NOT EXISTS public.scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  qrcode_id UUID NOT NULL REFERENCES public.qrcodes(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  device_type TEXT,
  browser TEXT,
  os TEXT,
  country TEXT,
  city TEXT,
  ip_address TEXT,
  user_agent TEXT,
  referer TEXT,
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;

-- Policies para scans
CREATE POLICY "scans_select_own" ON public.scans FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "scans_insert_own" ON public.scans FOR INSERT 
  WITH CHECK (auth.uid() = user_id);
