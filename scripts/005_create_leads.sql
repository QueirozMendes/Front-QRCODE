-- Tabela de Leads (CRM)
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES public.qrcodes(id) ON DELETE SET NULL,
  form_id UUID REFERENCES public.forms(id) ON DELETE SET NULL,
  name TEXT,
  email TEXT,
  phone TEXT,
  company TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
  source TEXT,
  custom_fields JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Policies para leads
CREATE POLICY "leads_select_own" ON public.leads FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "leads_insert_own" ON public.leads FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "leads_update_own" ON public.leads FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "leads_delete_own" ON public.leads FOR DELETE 
  USING (auth.uid() = user_id);
