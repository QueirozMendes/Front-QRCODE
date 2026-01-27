-- Tabela de Formulários personalizados
CREATE TABLE IF NOT EXISTS public.forms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES public.qrcodes(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  fields JSONB NOT NULL,
  submit_url TEXT,
  api_key TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  submissions_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.forms ENABLE ROW LEVEL SECURITY;

-- Policies para forms
CREATE POLICY "forms_select_own" ON public.forms FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "forms_insert_own" ON public.forms FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "forms_update_own" ON public.forms FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "forms_delete_own" ON public.forms FOR DELETE 
  USING (auth.uid() = user_id);
