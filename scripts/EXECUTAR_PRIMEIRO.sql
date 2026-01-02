-- ============================================
-- SCRIPT DE SETUP COMPLETO DO QR FLOW
-- Execute este script INTEIRO no SQL Editor do Supabase
-- ============================================

-- 1. CRIAR TABELA DE PERFIS
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'master')),
  subscription TEXT DEFAULT 'trial' CHECK (subscription IN ('trial', 'start', 'avancado', 'master_hub')),
  organization_id UUID,
  trial_ends_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
  trial_qrcodes_created INTEGER DEFAULT 0,
  trial_campaigns_created INTEGER DEFAULT 0,
  trial_qrcodes_limit INTEGER DEFAULT 5,
  trial_campaigns_limit INTEGER DEFAULT 5,
  mercadopago_customer_id TEXT,
  mercadopago_subscription_id TEXT,
  subscription_status TEXT DEFAULT 'trial',
  subscription_ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CRIAR TABELA DE CAMPANHAS
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'draft')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CRIAR TABELA DE QR CODES
CREATE TABLE IF NOT EXISTS qrcodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID,
  name TEXT NOT NULL,
  destination_url TEXT NOT NULL,
  short_code TEXT UNIQUE NOT NULL,
  qr_data TEXT NOT NULL,
  qr_color TEXT DEFAULT '#000000',
  qr_bg_color TEXT DEFAULT '#FFFFFF',
  qr_style TEXT DEFAULT 'square',
  logo_url TEXT,
  is_dynamic BOOLEAN DEFAULT true,
  scan_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. CRIAR TABELA DE LINKS
CREATE TABLE IF NOT EXISTS links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID,
  short_code TEXT UNIQUE NOT NULL,
  destination_url TEXT NOT NULL,
  title TEXT,
  click_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CRIAR TABELA DE ANALYTICS (SCANS)
CREATE TABLE IF NOT EXISTS scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Informações de rastreamento
  scanned_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address TEXT,
  user_agent TEXT,
  device_type TEXT,
  browser TEXT,
  os TEXT,
  
  -- Localização
  country TEXT,
  city TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  
  -- UTM e tracking
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  referrer TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. CRIAR TABELA DE LEADS
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE SET NULL,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID,
  
  -- Informações do lead
  name TEXT,
  email TEXT,
  phone TEXT,
  company TEXT,
  message TEXT,
  
  -- Scoring e qualificação
  score INTEGER DEFAULT 0,
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
  
  -- Origem
  source TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. CRIAR TABELA DE FORMULÁRIOS
CREATE TABLE IF NOT EXISTS forms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID,
  name TEXT NOT NULL,
  fields JSONB NOT NULL,
  submissions_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. CRIAR TABELA DE SUBMISSÕES DE FORMULÁRIOS
CREATE TABLE IF NOT EXISTS form_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID REFERENCES forms(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. CRIAR TABELA DE ORGANIZAÇÕES
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. CRIAR ÍNDICES PARA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_campaign_id ON qrcodes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_short_code ON qrcodes(short_code);
CREATE INDEX IF NOT EXISTS idx_links_short_code ON links(short_code);
CREATE INDEX IF NOT EXISTS idx_scans_qrcode_id ON scans(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_scans_campaign_id ON scans(campaign_id);
CREATE INDEX IF NOT EXISTS idx_scans_scanned_at ON scans(scanned_at);
CREATE INDEX IF NOT EXISTS idx_leads_campaign_id ON leads(campaign_id);

-- 11. HABILITAR RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE qrcodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE links ENABLE ROW LEVEL SECURITY;
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE form_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

-- 12. CRIAR POLÍTICAS RLS

-- Policies para profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Policies para campaigns
DROP POLICY IF EXISTS "Users can view own campaigns" ON campaigns;
CREATE POLICY "Users can view own campaigns" ON campaigns FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create campaigns" ON campaigns;
CREATE POLICY "Users can create campaigns" ON campaigns FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own campaigns" ON campaigns;
CREATE POLICY "Users can update own campaigns" ON campaigns FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own campaigns" ON campaigns;
CREATE POLICY "Users can delete own campaigns" ON campaigns FOR DELETE USING (auth.uid() = user_id);

-- Policies para qrcodes
DROP POLICY IF EXISTS "Users can view own qrcodes" ON qrcodes;
CREATE POLICY "Users can view own qrcodes" ON qrcodes FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create qrcodes" ON qrcodes;
CREATE POLICY "Users can create qrcodes" ON qrcodes FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own qrcodes" ON qrcodes;
CREATE POLICY "Users can update own qrcodes" ON qrcodes FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own qrcodes" ON qrcodes;
CREATE POLICY "Users can delete own qrcodes" ON qrcodes FOR DELETE USING (auth.uid() = user_id);

-- Policies para links
DROP POLICY IF EXISTS "Users can view own links" ON links;
CREATE POLICY "Users can view own links" ON links FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create links" ON links;
CREATE POLICY "Users can create links" ON links FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policies para scans (público pode inserir, usuários podem ver seus scans)
DROP POLICY IF EXISTS "Anyone can insert scans" ON scans;
CREATE POLICY "Anyone can insert scans" ON scans FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view scans of their qrcodes" ON scans;
CREATE POLICY "Users can view scans of their qrcodes" ON scans FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM qrcodes WHERE qrcodes.id = scans.qrcode_id AND qrcodes.user_id = auth.uid()
  )
);

-- Policies para leads
DROP POLICY IF EXISTS "Users can view own leads" ON leads;
CREATE POLICY "Users can view own leads" ON leads FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create leads" ON leads;
CREATE POLICY "Users can create leads" ON leads FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 13. CRIAR FUNÇÕES AUXILIARES

-- Função para gerar short code único
CREATE OR REPLACE FUNCTION generate_short_code()
RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- 14. INSERIR USUÁRIO MASTER
INSERT INTO auth.users (id, email)
VALUES ('00000000-0000-0000-0000-000000000001', 'gabrielmqueiroz12@gmail.com')
ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, email, full_name, role, subscription, trial_qrcodes_limit, trial_campaigns_limit)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'gabrielmqueiroz12@gmail.com',
  'Gabriel Mendes',
  'master',
  'master_hub',
  999999,
  999999
)
ON CONFLICT (id) DO UPDATE SET
  role = 'master',
  subscription = 'master_hub',
  trial_qrcodes_limit = 999999,
  trial_campaigns_limit = 999999;

-- ============================================
-- FIM DO SCRIPT
-- ============================================
