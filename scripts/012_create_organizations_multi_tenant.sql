-- Sistema Multi-Tenant: Tabela de Organizações/Empresas
-- Apenas o admin master pode criar e gerenciar organizações

-- Tabela de organizações
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE, -- URL amigável: empresa-x, empresa-y
  cnpj TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  country TEXT DEFAULT 'Brasil',
  subscription_plan TEXT NOT NULL DEFAULT 'start' CHECK (subscription_plan IN ('start', 'advanced', 'master')),
  subscription_status TEXT NOT NULL DEFAULT 'trial' CHECK (subscription_status IN ('trial', 'active', 'suspended', 'cancelled')),
  trial_start_date TIMESTAMPTZ,
  trial_end_date TIMESTAMPTZ,
  subscription_start_date TIMESTAMPTZ,
  subscription_end_date TIMESTAMPTZ,
  max_users INTEGER DEFAULT 5, -- Limite de usuários por plano
  max_qrcodes INTEGER DEFAULT 10, -- Limite de QR Codes por plano
  max_campaigns INTEGER DEFAULT 3, -- Limite de campanhas por plano
  logo_url TEXT,
  settings JSONB DEFAULT '{}', -- Configurações customizadas
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_organizations_slug ON public.organizations(slug);
CREATE INDEX IF NOT EXISTS idx_organizations_subscription_status ON public.organizations(subscription_status);
CREATE INDEX IF NOT EXISTS idx_organizations_created_by ON public.organizations(created_by);

-- Habilitar RLS
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

-- Políticas RLS: Apenas master pode gerenciar organizações
CREATE POLICY "organizations_master_all" ON public.organizations
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.email = 'gabrielmqueiroz12@gmail.com'
    )
  );

-- Usuários podem ver apenas sua própria organização
CREATE POLICY "organizations_select_own" ON public.organizations
  FOR SELECT
  USING (
    id IN (
      SELECT organization_id FROM public.profiles
      WHERE profiles.id = auth.uid()
    )
  );

-- Atualizar tabela de profiles para incluir organization_id
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('master', 'admin', 'user'));
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS trial_end_date TIMESTAMPTZ;

-- Índice para organization_id
CREATE INDEX IF NOT EXISTS idx_profiles_organization_id ON public.profiles(organization_id);

-- Atualizar políticas RLS de profiles para considerar organização
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;

-- Nova política: usuários veem apenas dados de sua organização
CREATE POLICY "profiles_select_org" ON public.profiles
  FOR SELECT
  USING (
    auth.uid() = id OR -- Próprio perfil
    organization_id IN ( -- Ou mesma organização
      SELECT organization_id FROM public.profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id);

-- Master pode ver todos os perfis
CREATE POLICY "profiles_master_all" ON public.profiles
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
      AND p.email = 'gabrielmqueiroz12@gmail.com'
    )
  );

-- Atualizar perfil master
UPDATE public.profiles
SET 
  role = 'master',
  subscription = 'master',
  organization_id = NULL -- Master não pertence a nenhuma organização específica
WHERE email = 'gabrielmqueiroz12@gmail.com';

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_organizations_updated_at
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
