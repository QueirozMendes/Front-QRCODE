-- ============================================
-- QR HUB - SETUP COMPLETO DO BANCO DE DADOS
-- Execute este script no SQL Editor do Supabase
-- ============================================

-- 1. TABELA DE PERFIS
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

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Master can view all profiles" ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'master')
);

-- 2. TABELA DE ORGANIZAÇÕES (Multi-tenant)
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  subscription TEXT DEFAULT 'trial',
  max_users INTEGER DEFAULT 1,
  max_qrcodes INTEGER DEFAULT 5,
  max_campaigns INTEGER DEFAULT 5,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own organization" ON organizations FOR SELECT USING (
  owner_id = auth.uid() OR 
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND organization_id = organizations.id)
);

-- 3. TABELA DE CAMPANHAS
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id),
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed')),
  budget DECIMAL(10,2),
  cost DECIMAL(10,2) DEFAULT 0,
  revenue DECIMAL(10,2) DEFAULT 0,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own campaigns" ON campaigns FOR ALL USING (auth.uid() = user_id);

-- 4. TABELA DE QR CODES
CREATE TABLE IF NOT EXISTS qrcodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  destination_url TEXT NOT NULL,
  short_url TEXT UNIQUE,
  qr_data TEXT NOT NULL,
  color TEXT DEFAULT '#8B5CF6',
  background_color TEXT DEFAULT '#FFFFFF',
  logo_url TEXT,
  style TEXT DEFAULT 'square',
  is_active BOOLEAN DEFAULT true,
  scans_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE qrcodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own qrcodes" ON qrcodes FOR ALL USING (auth.uid() = user_id);

-- 5. TABELA DE LINKS
CREATE TABLE IF NOT EXISTS links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id),
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  short_code TEXT UNIQUE NOT NULL,
  destination_url TEXT NOT NULL,
  title TEXT,
  is_active BOOLEAN DEFAULT true,
  clicks_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own links" ON links FOR ALL USING (auth.uid() = user_id);

-- 6. TABELA DE LEADS
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id),
  campaign_id UUID REFERENCES campaigns(id),
  qrcode_id UUID REFERENCES qrcodes(id),
  name TEXT,
  email TEXT,
  phone TEXT,
  company TEXT,
  notes TEXT,
  custom_fields JSONB,
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
  source TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own leads" ON leads FOR ALL USING (auth.uid() = user_id);

-- 7. TABELA DE FORMULÁRIOS
CREATE TABLE IF NOT EXISTS forms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id),
  name TEXT NOT NULL,
  description TEXT,
  fields JSONB NOT NULL,
  qrcode_ids UUID[],
  is_active BOOLEAN DEFAULT true,
  submissions_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE forms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own forms" ON forms FOR ALL USING (auth.uid() = user_id);

-- 8. TABELA DE SCANS
CREATE TABLE IF NOT EXISTS scans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  device_type TEXT,
  browser TEXT,
  os TEXT,
  country TEXT,
  city TEXT,
  ip_address TEXT,
  user_agent TEXT,
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE scans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view scans of own qrcodes" ON scans FOR SELECT USING (
  EXISTS (SELECT 1 FROM qrcodes WHERE qrcodes.id = scans.qrcode_id AND qrcodes.user_id = auth.uid())
);

-- 9. TABELA DE ANALYTICS
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id),
  campaign_id UUID REFERENCES campaigns(id),
  qrcode_id UUID REFERENCES qrcodes(id),
  metric_type TEXT NOT NULL,
  metric_value DECIMAL(10,2),
  date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own analytics" ON analytics FOR SELECT USING (auth.uid() = user_id);

-- 10. TABELA DE NOTIFICAÇÕES
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own notifications" ON notifications FOR ALL USING (auth.uid() = user_id);

-- ÍNDICES PARA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_organization_id ON campaigns(organization_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_user_id ON qrcodes(user_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_campaign_id ON qrcodes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_links_short_code ON links(short_code);
CREATE INDEX IF NOT EXISTS idx_scans_qrcode_id ON scans(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_scans_scanned_at ON scans(scanned_at);
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_campaign_id ON analytics(campaign_id);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON analytics(date);

-- TRIGGER PARA CRIAR PERFIL AUTOMATICAMENTE
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- FUNÇÕES PARA VERIFICAR LIMITES DE TRIAL
CREATE OR REPLACE FUNCTION can_create_qrcode(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_trial_qrcodes_created INTEGER;
  v_trial_qrcodes_limit INTEGER;
  v_subscription TEXT;
BEGIN
  SELECT trial_qrcodes_created, trial_qrcodes_limit, subscription
  INTO v_trial_qrcodes_created, v_trial_qrcodes_limit, v_subscription
  FROM profiles
  WHERE id = p_user_id;
  
  IF v_subscription != 'trial' THEN
    RETURN TRUE;
  END IF;
  
  RETURN v_trial_qrcodes_created < v_trial_qrcodes_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION can_create_campaign(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_trial_campaigns_created INTEGER;
  v_trial_campaigns_limit INTEGER;
  v_subscription TEXT;
BEGIN
  SELECT trial_campaigns_created, trial_campaigns_limit, subscription
  INTO v_trial_campaigns_created, v_trial_campaigns_limit, v_subscription
  FROM profiles
  WHERE id = p_user_id;
  
  IF v_subscription != 'trial' THEN
    RETURN TRUE;
  END IF;
  
  RETURN v_trial_campaigns_created < v_trial_campaigns_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- TRIGGERS PARA INCREMENTAR CONTADORES
CREATE OR REPLACE FUNCTION increment_qrcode_counter()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles
  SET trial_qrcodes_created = trial_qrcodes_created + 1
  WHERE id = NEW.user_id AND subscription = 'trial';
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS after_qrcode_insert ON qrcodes;
CREATE TRIGGER after_qrcode_insert
  AFTER INSERT ON qrcodes
  FOR EACH ROW EXECUTE FUNCTION increment_qrcode_counter();

CREATE OR REPLACE FUNCTION increment_campaign_counter()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles
  SET trial_campaigns_created = trial_campaigns_created + 1
  WHERE id = NEW.user_id AND subscription = 'trial';
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS after_campaign_insert ON campaigns;
CREATE TRIGGER after_campaign_insert
  AFTER INSERT ON campaigns
  FOR EACH ROW EXECUTE FUNCTION increment_campaign_counter();

-- ============================================
-- SETUP COMPLETO!
-- ============================================
