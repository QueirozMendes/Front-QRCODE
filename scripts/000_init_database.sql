-- ============================================
-- QR HUB - SETUP COMPLETO DO BANCO DE DADOS
-- ============================================
-- Execute este script uma única vez para criar todo o banco de dados

-- ============================================
-- 1. CRIAR EXTENSÕES NECESSÁRIAS
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- 2. CRIAR TABELA DE ORGANIZAÇÕES (MULTI-TENANT)
-- ============================================
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  plan TEXT NOT NULL DEFAULT 'trial',
  status TEXT NOT NULL DEFAULT 'active',
  trial_ends_at TIMESTAMPTZ,
  subscription_id TEXT,
  subscription_status TEXT,
  max_users INTEGER DEFAULT 5,
  max_qrcodes INTEGER DEFAULT 5,
  max_campaigns INTEGER DEFAULT 5,
  mercadopago_customer_id TEXT,
  mercadopago_subscription_id TEXT,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 3. CRIAR TABELA DE PROFILES (USUÁRIOS)
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'user',
  is_master BOOLEAN DEFAULT FALSE,
  trial_ends_at TIMESTAMPTZ,
  trial_qrcodes_created INTEGER DEFAULT 0,
  trial_campaigns_created INTEGER DEFAULT 0,
  trial_max_qrcodes INTEGER DEFAULT 5,
  trial_max_campaigns INTEGER DEFAULT 5,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 4. CRIAR TABELA DE CAMPANHAS
-- ============================================
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active',
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  budget DECIMAL(10,2),
  spent DECIMAL(10,2) DEFAULT 0,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 5. CRIAR TABELA DE QR CODES
-- ============================================
CREATE TABLE IF NOT EXISTS qrcodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  short_code TEXT UNIQUE NOT NULL,
  destination_url TEXT NOT NULL,
  qr_image_url TEXT,
  qr_data TEXT,
  style JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active',
  scans_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 6. CRIAR TABELA DE LINKS
-- ============================================
CREATE TABLE IF NOT EXISTS links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  short_code TEXT UNIQUE NOT NULL,
  destination_url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  clicks INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 7. CRIAR TABELA DE LEADS
-- ============================================
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE SET NULL,
  form_id UUID,
  email TEXT,
  name TEXT,
  phone TEXT,
  company TEXT,
  source TEXT,
  status TEXT DEFAULT 'new',
  score INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 8. CRIAR TABELA DE FORMULÁRIOS
-- ============================================
CREATE TABLE IF NOT EXISTS forms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  fields JSONB DEFAULT '[]',
  settings JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active',
  submissions_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 9. CRIAR TABELA DE SCANS (RASTREAMENTO)
-- ============================================
CREATE TABLE IF NOT EXISTS scans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  user_agent TEXT,
  ip_address TEXT,
  country TEXT,
  city TEXT,
  device TEXT,
  browser TEXT,
  os TEXT,
  referrer TEXT,
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 10. CRIAR TABELA DE ANALYTICS
-- ============================================
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  scans INTEGER DEFAULT 0,
  unique_scans INTEGER DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  revenue DECIMAL(10,2) DEFAULT 0,
  costs DECIMAL(10,2) DEFAULT 0,
  metrics JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(qrcode_id, date)
);

-- ============================================
-- 11. CRIAR TABELA DE NOTIFICAÇÕES
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  read BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 12. HABILITAR ROW LEVEL SECURITY (RLS)
-- ============================================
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

-- ============================================
-- 13. CRIAR POLÍTICAS RLS - ORGANIZATIONS
-- ============================================
CREATE POLICY "Users can view their own organization"
  ON organizations FOR SELECT
  USING (
    id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Masters can view all organizations"
  ON organizations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND is_master = TRUE
    )
  );

CREATE POLICY "Masters can insert organizations"
  ON organizations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND is_master = TRUE
    )
  );

CREATE POLICY "Masters can update organizations"
  ON organizations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND is_master = TRUE
    )
  );

-- ============================================
-- 14. CRIAR POLÍTICAS RLS - PROFILES
-- ============================================
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can view profiles in their organization"
  ON profiles FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Masters can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND is_master = TRUE
    )
  );

-- ============================================
-- 15. CRIAR POLÍTICAS RLS - CAMPAIGNS
-- ============================================
CREATE POLICY "Users can view campaigns in their organization"
  ON campaigns FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create campaigns in their organization"
  ON campaigns FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update campaigns in their organization"
  ON campaigns FOR UPDATE
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete campaigns in their organization"
  ON campaigns FOR DELETE
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- ============================================
-- 16. CRIAR POLÍTICAS RLS - QRCODES
-- ============================================
CREATE POLICY "Users can view qrcodes in their organization"
  ON qrcodes FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create qrcodes in their organization"
  ON qrcodes FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update qrcodes in their organization"
  ON qrcodes FOR UPDATE
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete qrcodes in their organization"
  ON qrcodes FOR DELETE
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- ============================================
-- 17. CRIAR POLÍTICAS RLS - OUTRAS TABELAS
-- ============================================
-- Links
CREATE POLICY "Users can view links in their organization"
  ON links FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can manage links in their organization"
  ON links FOR ALL
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

-- Leads
CREATE POLICY "Users can view leads in their organization"
  ON leads FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can manage leads in their organization"
  ON leads FOR ALL
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

-- Forms
CREATE POLICY "Users can view forms in their organization"
  ON forms FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can manage forms in their organization"
  ON forms FOR ALL
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

-- Scans
CREATE POLICY "Users can view scans in their organization"
  ON scans FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Anyone can insert scans"
  ON scans FOR INSERT
  WITH CHECK (TRUE);

-- Analytics
CREATE POLICY "Users can view analytics in their organization"
  ON analytics FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can manage analytics in their organization"
  ON analytics FOR ALL
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

-- Notifications
CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (user_id = auth.uid());

-- ============================================
-- 18. CRIAR ÍNDICES PARA PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_profiles_organization ON profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_campaigns_organization ON campaigns(organization_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_user ON campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_organization ON qrcodes(organization_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_campaign ON qrcodes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_short_code ON qrcodes(short_code);
CREATE INDEX IF NOT EXISTS idx_links_qrcode ON links(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_links_short_code ON links(short_code);
CREATE INDEX IF NOT EXISTS idx_scans_qrcode ON scans(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_scans_date ON scans(scanned_at);
CREATE INDEX IF NOT EXISTS idx_analytics_qrcode_date ON analytics(qrcode_id, date);
CREATE INDEX IF NOT EXISTS idx_leads_organization ON leads(organization_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

-- ============================================
-- 19. CRIAR TRIGGER PARA ATUALIZAR updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_qrcodes_updated_at BEFORE UPDATE ON qrcodes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 20. CRIAR FUNÇÕES ÚTEIS
-- ============================================

-- Função para verificar se usuário pode criar QR Code
CREATE OR REPLACE FUNCTION can_create_qrcode(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  profile_record RECORD;
BEGIN
  SELECT * INTO profile_record FROM profiles WHERE id = user_id;
  
  -- Se é master, pode criar sem limites
  IF profile_record.is_master THEN
    RETURN TRUE;
  END IF;
  
  -- Se trial expirou
  IF profile_record.trial_ends_at < NOW() THEN
    RETURN FALSE;
  END IF;
  
  -- Se atingiu o limite de QR codes
  IF profile_record.trial_qrcodes_created >= profile_record.trial_max_qrcodes THEN
    RETURN FALSE;
  END IF;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Função para verificar se usuário pode criar campanha
CREATE OR REPLACE FUNCTION can_create_campaign(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  profile_record RECORD;
BEGIN
  SELECT * INTO profile_record FROM profiles WHERE id = user_id;
  
  -- Se é master, pode criar sem limites
  IF profile_record.is_master THEN
    RETURN TRUE;
  END IF;
  
  -- Se trial expirou
  IF profile_record.trial_ends_at < NOW() THEN
    RETURN FALSE;
  END IF;
  
  -- Se atingiu o limite de campanhas
  IF profile_record.trial_campaigns_created >= profile_record.trial_max_campaigns THEN
    RETURN FALSE;
  END IF;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Função para incrementar contador de QR codes
CREATE OR REPLACE FUNCTION increment_qrcode_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles 
  SET trial_qrcodes_created = trial_qrcodes_created + 1
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER increment_qrcode_count_trigger
  AFTER INSERT ON qrcodes
  FOR EACH ROW
  EXECUTE FUNCTION increment_qrcode_count();

-- Função para incrementar contador de campanhas
CREATE OR REPLACE FUNCTION increment_campaign_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles 
  SET trial_campaigns_created = trial_campaigns_created + 1
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER increment_campaign_count_trigger
  AFTER INSERT ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION increment_campaign_count();

-- ============================================
-- 21. INSERIR USUÁRIO MASTER INICIAL
-- ============================================

-- Primeiro, inserir na tabela auth.users (se não existir)
DO $$
BEGIN
  -- Nota: Este insert só funcionará se você tiver permissões adequadas
  -- Em produção, crie o usuário através do Supabase Auth UI
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'gabrielmqueiroz12@gmail.com') THEN
    INSERT INTO auth.users (
      id,
      email,
      encrypted_password,
      email_confirmed_at,
      created_at,
      updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000001',
      'gabrielmqueiroz12@gmail.com',
      crypt('123Senha', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW()
    );
  END IF;
END $$;

-- Inserir profile do usuário master
INSERT INTO profiles (
  id,
  email,
  full_name,
  role,
  is_master,
  trial_ends_at,
  trial_qrcodes_created,
  trial_campaigns_created,
  trial_max_qrcodes,
  trial_max_campaigns
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'gabrielmqueiroz12@gmail.com',
  'Gabriel Queiroz',
  'admin',
  TRUE,
  NOW() + INTERVAL '100 years',
  0,
  0,
  999999,
  999999
) ON CONFLICT (id) DO NOTHING;

-- ============================================
-- FIM DO SETUP
-- ============================================
