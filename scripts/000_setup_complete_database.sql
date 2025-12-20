-- ============================================
-- SCRIPT COMPLETO DE SETUP DO BANCO DE DADOS
-- QR Hub - Sistema Multi-Tenant
-- ============================================

-- 1. Criar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Criar tabela de organizações
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  subscription_plan VARCHAR(50) DEFAULT 'start',
  subscription_status VARCHAR(50) DEFAULT 'active',
  max_users INTEGER DEFAULT 1,
  max_qrcodes INTEGER DEFAULT 5,
  max_campaigns INTEGER DEFAULT 5,
  mercadopago_customer_id VARCHAR(255),
  mercadopago_subscription_id VARCHAR(255),
  subscription_started_at TIMESTAMPTZ,
  subscription_ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Criar tabela de perfis de usuários
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255),
  avatar_url TEXT,
  phone VARCHAR(50),
  company VARCHAR(255),
  role VARCHAR(50) DEFAULT 'user',
  subscription_plan VARCHAR(50) DEFAULT 'trial',
  trial_ends_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '7 days',
  trial_qrcodes_created INTEGER DEFAULT 0,
  trial_campaigns_created INTEGER DEFAULT 0,
  trial_qrcodes_limit INTEGER DEFAULT 5,
  trial_campaigns_limit INTEGER DEFAULT 5,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Criar tabela de campanhas
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'active',
  total_scans INTEGER DEFAULT 0,
  total_leads INTEGER DEFAULT 0,
  conversion_rate DECIMAL(5,2) DEFAULT 0,
  revenue DECIMAL(10,2) DEFAULT 0,
  cost DECIMAL(10,2) DEFAULT 0,
  profit DECIMAL(10,2) DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Criar tabela de QR Codes
CREATE TABLE IF NOT EXISTS qrcodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  short_url VARCHAR(255) UNIQUE NOT NULL,
  destination_url TEXT NOT NULL,
  qr_code_url TEXT,
  qr_color VARCHAR(7) DEFAULT '#6366f1',
  bg_color VARCHAR(7) DEFAULT '#ffffff',
  logo_url TEXT,
  style VARCHAR(50) DEFAULT 'square',
  total_scans INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Criar tabela de Links
CREATE TABLE IF NOT EXISTS links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE SET NULL,
  short_code VARCHAR(50) UNIQUE NOT NULL,
  short_url VARCHAR(255) UNIQUE NOT NULL,
  destination_url TEXT NOT NULL,
  title VARCHAR(255),
  total_clicks INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Criar tabela de Leads
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE SET NULL,
  form_id UUID,
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  company VARCHAR(255),
  custom_data JSONB,
  status VARCHAR(50) DEFAULT 'new',
  score INTEGER DEFAULT 0,
  source VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Criar tabela de Formulários
CREATE TABLE IF NOT EXISTS forms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  fields JSONB NOT NULL,
  api_endpoint TEXT,
  html_code TEXT,
  total_submissions INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Criar tabela de Scans
CREATE TABLE IF NOT EXISTS scans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  device_type VARCHAR(50),
  browser VARCHAR(100),
  os VARCHAR(100),
  country VARCHAR(100),
  city VARCHAR(100),
  ip_address VARCHAR(45),
  user_agent TEXT,
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Criar tabela de Analytics
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_scans INTEGER DEFAULT 0,
  unique_scans INTEGER DEFAULT 0,
  total_leads INTEGER DEFAULT 0,
  conversion_rate DECIMAL(5,2) DEFAULT 0,
  revenue DECIMAL(10,2) DEFAULT 0,
  cost DECIMAL(10,2) DEFAULT 0,
  profit DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(campaign_id, qrcode_id, date)
);

-- 11. Criar tabela de Notificações
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  link TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_profiles_organization ON profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_organization ON campaigns(organization_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_user ON campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_organization ON qrcodes(organization_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_campaign ON qrcodes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_links_organization ON links(organization_id);
CREATE INDEX IF NOT EXISTS idx_leads_organization ON leads(organization_id);
CREATE INDEX IF NOT EXISTS idx_leads_campaign ON leads(campaign_id);
CREATE INDEX IF NOT EXISTS idx_scans_qrcode ON scans(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_scans_date ON scans(scanned_at);
CREATE INDEX IF NOT EXISTS idx_analytics_campaign ON analytics(campaign_id);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON analytics(date);

-- 13. Habilitar RLS (Row Level Security) em todas as tabelas
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE qrcodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE links ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 14. Criar políticas RLS para profiles
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- 15. Criar políticas RLS para campanhas
CREATE POLICY "Users can view their organization campaigns" ON campaigns
  FOR SELECT USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create campaigns" ON campaigns
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update their campaigns" ON campaigns
  FOR UPDATE USING (
    user_id = auth.uid() AND
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- 16. Criar políticas RLS para QR Codes
CREATE POLICY "Users can view their organization qrcodes" ON qrcodes
  FOR SELECT USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create qrcodes" ON qrcodes
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- 17. Aplicar políticas similares para outras tabelas
CREATE POLICY "Users can view their organization links" ON links
  FOR SELECT USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can view their organization leads" ON leads
  FOR SELECT USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can view their organization forms" ON forms
  FOR SELECT USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can view their organization notifications" ON notifications
  FOR SELECT USING (user_id = auth.uid());

-- 18. Criar trigger para criar perfil automaticamente ao registrar usuário
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 19. Criar função para verificar limites de trial
CREATE OR REPLACE FUNCTION check_trial_limits(user_uuid UUID)
RETURNS TABLE(can_create_qrcode BOOLEAN, can_create_campaign BOOLEAN, trial_expired BOOLEAN) AS $$
DECLARE
  profile_record RECORD;
BEGIN
  SELECT * INTO profile_record FROM profiles WHERE id = user_uuid;
  
  RETURN QUERY SELECT
    (profile_record.trial_qrcodes_created < profile_record.trial_qrcodes_limit) AS can_create_qrcode,
    (profile_record.trial_campaigns_created < profile_record.trial_campaigns_limit) AS can_create_campaign,
    (profile_record.trial_ends_at < NOW()) AS trial_expired;
END;
$$ LANGUAGE plpgsql;

-- 20. Criar função para incrementar contadores de trial
CREATE OR REPLACE FUNCTION increment_trial_counter()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'qrcodes' THEN
    UPDATE profiles 
    SET trial_qrcodes_created = trial_qrcodes_created + 1
    WHERE id = NEW.user_id;
  ELSIF TG_TABLE_NAME = 'campaigns' THEN
    UPDATE profiles 
    SET trial_campaigns_created = trial_campaigns_created + 1
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 21. Criar triggers para incrementar contadores
DROP TRIGGER IF EXISTS increment_qrcode_counter ON qrcodes;
CREATE TRIGGER increment_qrcode_counter
  AFTER INSERT ON qrcodes
  FOR EACH ROW EXECUTE FUNCTION increment_trial_counter();

DROP TRIGGER IF EXISTS increment_campaign_counter ON campaigns;
CREATE TRIGGER increment_campaign_counter
  AFTER INSERT ON campaigns
  FOR EACH ROW EXECUTE FUNCTION increment_trial_counter();

-- 22. Inserir usuário master
INSERT INTO profiles (
  id,
  email,
  full_name,
  role,
  subscription_plan,
  trial_ends_at,
  trial_qrcodes_limit,
  trial_campaigns_limit
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'gabrielmqueiroz12@gmail.com',
  'Gabriel Queiroz',
  'master',
  'master_hub',
  NOW() + INTERVAL '100 years',
  999999,
  999999
) ON CONFLICT (email) DO UPDATE SET
  role = 'master',
  subscription_plan = 'master_hub',
  trial_qrcodes_limit = 999999,
  trial_campaigns_limit = 999999;

-- Script finalizado com sucesso!
