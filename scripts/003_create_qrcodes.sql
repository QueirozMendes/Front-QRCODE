-- Tabela de QR Codes
CREATE TABLE IF NOT EXISTS public.qrcodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  destination_url TEXT NOT NULL,
  short_url TEXT UNIQUE,
  qr_image_url TEXT,
  color_primary TEXT DEFAULT '#7c3aed',
  color_secondary TEXT DEFAULT '#a855f7',
  logo_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  total_scans INTEGER DEFAULT 0,
  unique_scans INTEGER DEFAULT 0,
  last_scan_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.qrcodes ENABLE ROW LEVEL SECURITY;

-- Policies para qrcodes
CREATE POLICY "qrcodes_select_own" ON public.qrcodes FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "qrcodes_insert_own" ON public.qrcodes FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "qrcodes_update_own" ON public.qrcodes FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "qrcodes_delete_own" ON public.qrcodes FOR DELETE 
  USING (auth.uid() = user_id);
