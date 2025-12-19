-- Tabela de Links dinâmicos
CREATE TABLE IF NOT EXISTS public.links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES public.qrcodes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  original_url TEXT NOT NULL,
  short_code TEXT UNIQUE NOT NULL,
  short_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  clicks INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;

-- Policies para links
CREATE POLICY "links_select_own" ON public.links FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "links_insert_own" ON public.links FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "links_update_own" ON public.links FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "links_delete_own" ON public.links FOR DELETE 
  USING (auth.uid() = user_id);
