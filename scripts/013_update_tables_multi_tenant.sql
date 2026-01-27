-- Atualizar todas as tabelas existentes para suportar multi-tenant

-- Adicionar organization_id em campaigns
ALTER TABLE public.campaigns ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_campaigns_organization_id ON public.campaigns(organization_id);

-- Atualizar RLS de campaigns
DROP POLICY IF EXISTS "campaigns_select_own" ON public.campaigns;
DROP POLICY IF EXISTS "campaigns_insert_own" ON public.campaigns;
DROP POLICY IF EXISTS "campaigns_update_own" ON public.campaigns;
DROP POLICY IF EXISTS "campaigns_delete_own" ON public.campaigns;

CREATE POLICY "campaigns_org_access" ON public.campaigns
  FOR ALL
  USING (
    organization_id IN (
      SELECT organization_id FROM public.profiles WHERE id = auth.uid()
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND email = 'gabrielmqueiroz12@gmail.com')
  );

-- Adicionar organization_id em qrcodes
ALTER TABLE public.qrcodes ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_qrcodes_organization_id ON public.qrcodes(organization_id);

-- Atualizar RLS de qrcodes
DROP POLICY IF EXISTS "qrcodes_select_own" ON public.qrcodes;
DROP POLICY IF EXISTS "qrcodes_insert_own" ON public.qrcodes;
DROP POLICY IF EXISTS "qrcodes_update_own" ON public.qrcodes;
DROP POLICY IF EXISTS "qrcodes_delete_own" ON public.qrcodes;

CREATE POLICY "qrcodes_org_access" ON public.qrcodes
  FOR ALL
  USING (
    organization_id IN (
      SELECT organization_id FROM public.profiles WHERE id = auth.uid()
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND email = 'gabrielmqueiroz12@gmail.com')
  );

-- Adicionar organization_id em links
ALTER TABLE public.links ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_links_organization_id ON public.links(organization_id);

-- Atualizar RLS de links
DROP POLICY IF EXISTS "links_select_own" ON public.links;
DROP POLICY IF EXISTS "links_insert_own" ON public.links;
DROP POLICY IF EXISTS "links_update_own" ON public.links;
DROP POLICY IF EXISTS "links_delete_own" ON public.links;

CREATE POLICY "links_org_access" ON public.links
  FOR ALL
  USING (
    organization_id IN (
      SELECT organization_id FROM public.profiles WHERE id = auth.uid()
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND email = 'gabrielmqueiroz12@gmail.com')
  );

-- Adicionar organization_id em leads
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_leads_organization_id ON public.leads(organization_id);

-- Atualizar RLS de leads
DROP POLICY IF EXISTS "leads_select_own" ON public.leads;
DROP POLICY IF EXISTS "leads_insert_own" ON public.leads;
DROP POLICY IF EXISTS "leads_update_own" ON public.leads;
DROP POLICY IF EXISTS "leads_delete_own" ON public.leads;

CREATE POLICY "leads_org_access" ON public.leads
  FOR ALL
  USING (
    organization_id IN (
      SELECT organization_id FROM public.profiles WHERE id = auth.uid()
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND email = 'gabrielmqueiroz12@gmail.com')
  );

-- Adicionar organization_id em forms
ALTER TABLE public.forms ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_forms_organization_id ON public.forms(organization_id);

-- Atualizar RLS de forms
DROP POLICY IF EXISTS "forms_select_own" ON public.forms;
DROP POLICY IF EXISTS "forms_insert_own" ON public.forms;
DROP POLICY IF EXISTS "forms_update_own" ON public.forms;
DROP POLICY IF EXISTS "forms_delete_own" ON public.forms;

CREATE POLICY "forms_org_access" ON public.forms
  FOR ALL
  USING (
    organization_id IN (
      SELECT organization_id FROM public.profiles WHERE id = auth.uid()
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND email = 'gabrielmqueiroz12@gmail.com')
  );

-- Adicionar organization_id em scans
ALTER TABLE public.scans ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_scans_organization_id ON public.scans(organization_id);

-- Atualizar RLS de scans
DROP POLICY IF EXISTS "scans_select_own" ON public.scans;

CREATE POLICY "scans_org_access" ON public.scans
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM public.profiles WHERE id = auth.uid()
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND email = 'gabrielmqueiroz12@gmail.com')
  );

-- Adicionar organization_id em analytics
ALTER TABLE public.analytics ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_analytics_organization_id ON public.analytics(organization_id);

-- Atualizar RLS de analytics
DROP POLICY IF EXISTS "analytics_select_own" ON public.analytics;

CREATE POLICY "analytics_org_access" ON public.analytics
  FOR ALL
  USING (
    organization_id IN (
      SELECT organization_id FROM public.profiles WHERE id = auth.uid()
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND email = 'gabrielmqueiroz12@gmail.com')
  );

-- Adicionar organization_id em notifications
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_notifications_organization_id ON public.notifications(organization_id);

-- Atualizar RLS de notifications
DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;

CREATE POLICY "notifications_org_access" ON public.notifications
  FOR ALL
  USING (
    organization_id IN (
      SELECT organization_id FROM public.profiles WHERE id = auth.uid()
    ) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND email = 'gabrielmqueiroz12@gmail.com')
  );
