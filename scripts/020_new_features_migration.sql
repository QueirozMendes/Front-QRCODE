-- ============================================
-- QR FLOW - MIGRAÇÃO: NOVAS FUNCIONALIDADES
-- ============================================
-- Execute este script no Supabase SQL Editor

-- ============================================
-- 1. TABELA DE PASTAS / CATEGORIAS
-- ============================================
CREATE TABLE IF NOT EXISTS folders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#7c3aed',
  icon TEXT DEFAULT 'folder',
  description TEXT,
  parent_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Adicionar folder_id na tabela de qrcodes (se não existir)
DO $$ BEGIN
  ALTER TABLE qrcodes ADD COLUMN IF NOT EXISTS folder_id UUID REFERENCES folders(id) ON DELETE SET NULL;
  ALTER TABLE qrcodes ADD COLUMN IF NOT EXISTS qr_type TEXT DEFAULT 'url';
  ALTER TABLE qrcodes ADD COLUMN IF NOT EXISTS qr_type_data JSONB DEFAULT '{}';
  ALTER TABLE qrcodes ADD COLUMN IF NOT EXISTS template_id TEXT;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- ============================================
-- 2. TABELA DE MEMBROS DA EQUIPE
-- ============================================
CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive')),
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  permissions JSONB DEFAULT '{"can_create_qr": true, "can_edit_qr": true, "can_delete_qr": false, "can_view_analytics": true, "can_manage_leads": true, "can_manage_team": false}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(owner_id, email)
);

-- ============================================
-- 3. TABELA DE DOMÍNIOS PERSONALIZADOS
-- ============================================
CREATE TABLE IF NOT EXISTS custom_domains (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  domain TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verifying', 'active', 'failed', 'expired')),
  verification_token TEXT,
  verified_at TIMESTAMPTZ,
  ssl_status TEXT DEFAULT 'pending',
  dns_records JSONB DEFAULT '[]',
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 4. TABELA DE AUTOMAÇÕES DE MARKETING
-- ============================================
CREATE TABLE IF NOT EXISTS automations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'draft')),
  trigger_type TEXT NOT NULL CHECK (trigger_type IN ('scan', 'lead_captured', 'scan_milestone', 'campaign_created', 'form_submitted', 'schedule')),
  trigger_config JSONB DEFAULT '{}',
  action_type TEXT NOT NULL CHECK (action_type IN ('send_email', 'send_whatsapp', 'webhook', 'notify_team', 'tag_lead', 'move_folder')),
  action_config JSONB DEFAULT '{}',
  conditions JSONB DEFAULT '[]',
  executions_count INTEGER DEFAULT 0,
  last_executed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 5. LOG DE EXECUÇÕES DE AUTOMAÇÕES
-- ============================================
CREATE TABLE IF NOT EXISTS automation_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  automation_id UUID NOT NULL REFERENCES automations(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('success', 'error', 'skipped')),
  trigger_data JSONB DEFAULT '{}',
  action_result JSONB DEFAULT '{}',
  error_message TEXT,
  executed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 6. CONFIGURAÇÃO DE WHATSAPP
-- ============================================
CREATE TABLE IF NOT EXISTS whatsapp_config (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  phone_number TEXT,
  api_provider TEXT DEFAULT 'meta' CHECK (api_provider IN ('meta', 'twilio', '360dialog', 'manual')),
  api_credentials JSONB DEFAULT '{}',
  is_connected BOOLEAN DEFAULT FALSE,
  webhook_url TEXT,
  message_templates JSONB DEFAULT '[]',
  notifications_enabled BOOLEAN DEFAULT TRUE,
  notify_on_scan BOOLEAN DEFAULT FALSE,
  notify_on_lead BOOLEAN DEFAULT TRUE,
  notify_on_milestone BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 7. PREFERÊNCIAS DE NOTIFICAÇÃO
-- ============================================
DO $$ BEGIN
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS notification_preferences JSONB DEFAULT '{"email_on_scan": false, "email_on_lead": true, "email_on_milestone": true, "push_on_scan": false, "push_on_lead": true, "push_on_support": true, "push_on_system": true, "whatsapp_on_lead": false}';
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- ============================================
-- 8. ÍNDICES PARA PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_folders_user_id ON folders(user_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_folder_id ON qrcodes(folder_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_qr_type ON qrcodes(qr_type);
CREATE INDEX IF NOT EXISTS idx_team_members_owner_id ON team_members(owner_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_team_members_email ON team_members(email);
CREATE INDEX IF NOT EXISTS idx_custom_domains_user_id ON custom_domains(user_id);
CREATE INDEX IF NOT EXISTS idx_custom_domains_domain ON custom_domains(domain);
CREATE INDEX IF NOT EXISTS idx_automations_user_id ON automations(user_id);
CREATE INDEX IF NOT EXISTS idx_automations_trigger_type ON automations(trigger_type);
CREATE INDEX IF NOT EXISTS idx_automation_logs_automation_id ON automation_logs(automation_id);

-- ============================================
-- 9. RLS (Row Level Security)
-- ============================================
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_config ENABLE ROW LEVEL SECURITY;

-- Políticas de acesso
CREATE POLICY IF NOT EXISTS "folders_user_access" ON folders FOR ALL USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "team_members_owner_access" ON team_members FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY IF NOT EXISTS "custom_domains_user_access" ON custom_domains FOR ALL USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "automations_user_access" ON automations FOR ALL USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "automation_logs_user_access" ON automation_logs FOR ALL USING (
  automation_id IN (SELECT id FROM automations WHERE user_id = auth.uid())
);
CREATE POLICY IF NOT EXISTS "whatsapp_config_user_access" ON whatsapp_config FOR ALL USING (auth.uid() = user_id);
