-- ============================================
-- QR FLOW - ESQUEMA COMPLETO DO BANCO DE DADOS
-- ============================================
-- Este script contém TODAS as tabelas do sistema.
-- Execute no Supabase SQL Editor para configurar um banco novo.
-- Todas as tabelas usam IF NOT EXISTS para segurança.
-- Última atualização: 2026-02-21

-- ============================================
-- TABELAS PRINCIPAIS
-- ============================================

-- 1. PERFIS DE USUÁRIO
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user',
  subscription TEXT DEFAULT 'trial',
  organization_id UUID,
  trial_ends_at TIMESTAMPTZ,
  trial_qrcodes_created INTEGER DEFAULT 0,
  trial_campaigns_created INTEGER DEFAULT 0,
  trial_qrcodes_limit INTEGER DEFAULT 5,
  trial_campaigns_limit INTEGER DEFAULT 5,
  mercadopago_customer_id TEXT,
  mercadopago_subscription_id TEXT,
  subscription_status TEXT DEFAULT 'active',
  subscription_ends_at TIMESTAMPTZ,
  notification_preferences JSONB DEFAULT '{"email_on_scan": false, "email_on_lead": true, "email_on_milestone": true, "push_on_scan": false, "push_on_lead": true, "push_on_support": true, "push_on_system": true, "whatsapp_on_lead": false}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. ORGANIZAÇÕES
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. MEMBROS DA ORGANIZAÇÃO
CREATE TABLE IF NOT EXISTS organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(organization_id, user_id)
);

-- 4. CAMPANHAS
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active',
  ga_tracking_id TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PASTAS (CATEGORIAS)
CREATE TABLE IF NOT EXISTS folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- 6. QR CODES
CREATE TABLE IF NOT EXISTS qrcodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  name TEXT,
  destination_url TEXT,
  short_code TEXT UNIQUE,
  qr_data TEXT,
  qr_color TEXT DEFAULT '#000000',
  qr_bg_color TEXT DEFAULT '#FFFFFF',
  qr_style TEXT DEFAULT 'square',
  qr_corner_style TEXT,
  qr_corner_dot_style TEXT,
  qr_gradient JSONB,
  logo_url TEXT,
  is_dynamic BOOLEAN DEFAULT TRUE,
  scan_count INTEGER DEFAULT 0,
  qr_type TEXT DEFAULT 'url',
  qr_type_data JSONB DEFAULT '{}',
  template_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. LINKS CURTOS
CREATE TABLE IF NOT EXISTS links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  short_code TEXT UNIQUE,
  destination_url TEXT NOT NULL,
  title TEXT,
  click_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. SCANS (RASTREAMENTO)
CREATE TABLE IF NOT EXISTS scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  scanned_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address TEXT,
  user_agent TEXT,
  device_type TEXT,
  browser TEXT,
  os TEXT,
  country TEXT,
  city TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  referrer TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. FORMULÁRIOS
CREATE TABLE IF NOT EXISTS forms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  fields JSONB DEFAULT '[]',
  api_key TEXT,
  submissions_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. SUBMISSÕES DE FORMULÁRIOS
CREATE TABLE IF NOT EXISTS form_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID REFERENCES forms(id) ON DELETE CASCADE,
  data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. LEADS
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE SET NULL,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  form_id UUID REFERENCES forms(id) ON DELETE SET NULL,
  name TEXT,
  email TEXT,
  phone TEXT,
  company TEXT,
  message TEXT,
  score INTEGER DEFAULT 0,
  status TEXT DEFAULT 'new',
  source TEXT,
  tags JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. MEMBROS DA EQUIPE
CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- 13. DOMÍNIOS PERSONALIZADOS
CREATE TABLE IF NOT EXISTS custom_domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- 14. AUTOMAÇÕES DE MARKETING
CREATE TABLE IF NOT EXISTS automations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- 15. LOG DE EXECUÇÕES DE AUTOMAÇÕES
CREATE TABLE IF NOT EXISTS automation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id UUID NOT NULL REFERENCES automations(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('success', 'error', 'skipped')),
  trigger_data JSONB DEFAULT '{}',
  action_result JSONB DEFAULT '{}',
  error_message TEXT,
  executed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. CONFIGURAÇÃO DE WHATSAPP
CREATE TABLE IF NOT EXISTS whatsapp_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- 17. NOTIFICAÇÕES
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT,
  type TEXT DEFAULT 'info',
  read BOOLEAN DEFAULT FALSE,
  link TEXT,
  metadata JSONB DEFAULT '{}',
  event_key TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. APARELHOS AUTORIZADOS PARA WEB PUSH
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent TEXT,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- ÍNDICES PARA PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_org_id ON profiles(organization_id);

CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_org_id ON campaigns(organization_id);

CREATE INDEX IF NOT EXISTS idx_qrcodes_user_id ON qrcodes(user_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_campaign_id ON qrcodes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_short_code ON qrcodes(short_code);
CREATE INDEX IF NOT EXISTS idx_qrcodes_folder_id ON qrcodes(folder_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_qr_type ON qrcodes(qr_type);

CREATE INDEX IF NOT EXISTS idx_links_short_code ON links(short_code);
CREATE INDEX IF NOT EXISTS idx_links_user_id ON links(user_id);
CREATE INDEX IF NOT EXISTS idx_links_qrcode_id ON links(qrcode_id);

CREATE INDEX IF NOT EXISTS idx_scans_qrcode_id ON scans(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_scans_campaign_id ON scans(campaign_id);
CREATE INDEX IF NOT EXISTS idx_scans_user_id ON scans(user_id);
CREATE INDEX IF NOT EXISTS idx_scans_scanned_at ON scans(scanned_at);

CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_campaign_id ON leads(campaign_id);
CREATE INDEX IF NOT EXISTS idx_leads_form_id ON leads(form_id);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);

CREATE INDEX IF NOT EXISTS idx_forms_user_id ON forms(user_id);
CREATE INDEX IF NOT EXISTS idx_forms_api_key ON forms(api_key);

CREATE INDEX IF NOT EXISTS idx_form_submissions_form_id ON form_submissions(form_id);

CREATE INDEX IF NOT EXISTS idx_folders_user_id ON folders(user_id);

CREATE INDEX IF NOT EXISTS idx_team_members_owner_id ON team_members(owner_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_team_members_email ON team_members(email);

CREATE INDEX IF NOT EXISTS idx_custom_domains_user_id ON custom_domains(user_id);
CREATE INDEX IF NOT EXISTS idx_custom_domains_domain ON custom_domains(domain);

CREATE INDEX IF NOT EXISTS idx_automations_user_id ON automations(user_id);
CREATE INDEX IF NOT EXISTS idx_automations_trigger_type ON automations(trigger_type);

CREATE INDEX IF NOT EXISTS idx_automation_logs_automation_id ON automation_logs(automation_id);

CREATE INDEX IF NOT EXISTS idx_org_members_org_id ON organization_members(organization_id);
CREATE INDEX IF NOT EXISTS idx_org_members_user_id ON organization_members(user_id);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_user_created ON notifications(user_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_notifications_user_event_key ON notifications(user_id, event_key) WHERE event_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_enabled ON push_subscriptions(user_id, enabled);

-- ============================================
-- RLS (Row Level Security)
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE qrcodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE links ENABLE ROW LEVEL SECURITY;
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE form_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- POLÍTICAS DE ACESSO (RLS Policies)
-- ============================================

-- Profiles
CREATE POLICY IF NOT EXISTS "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY IF NOT EXISTS "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY IF NOT EXISTS "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY IF NOT EXISTS "Service role full access profiles" ON profiles FOR ALL USING (true);

-- Organizations
CREATE POLICY IF NOT EXISTS "org_member_access" ON organizations FOR ALL USING (
  id IN (SELECT organization_id FROM organization_members WHERE user_id = auth.uid())
);

-- Organization Members
CREATE POLICY IF NOT EXISTS "org_members_access" ON organization_members FOR ALL USING (user_id = auth.uid());

-- Campaigns
CREATE POLICY IF NOT EXISTS "Users can view own campaigns" ON campaigns FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "Users can create campaigns" ON campaigns FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "Users can update own campaigns" ON campaigns FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "Users can delete own campaigns" ON campaigns FOR DELETE USING (auth.uid() = user_id);

-- QR Codes
CREATE POLICY IF NOT EXISTS "Users can view own qrcodes" ON qrcodes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "Users can create qrcodes" ON qrcodes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "Users can update own qrcodes" ON qrcodes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "Users can delete own qrcodes" ON qrcodes FOR DELETE USING (auth.uid() = user_id);

-- Links
CREATE POLICY IF NOT EXISTS "Users can view own links" ON links FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "Users can create links" ON links FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Scans
CREATE POLICY IF NOT EXISTS "Users can view scans of their qrcodes" ON scans FOR SELECT USING (
  user_id = auth.uid() OR qrcode_id IN (SELECT id FROM qrcodes WHERE user_id = auth.uid())
);
CREATE POLICY IF NOT EXISTS "Anyone can insert scans" ON scans FOR INSERT WITH CHECK (true);

-- Leads
CREATE POLICY IF NOT EXISTS "Users can view own leads" ON leads FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "Users can create leads" ON leads FOR INSERT WITH CHECK (true);

-- Forms
CREATE POLICY IF NOT EXISTS "Service role full access on forms" ON forms FOR ALL USING (true);

-- Form Submissions
CREATE POLICY IF NOT EXISTS "form_submissions_access" ON form_submissions FOR ALL USING (true);

-- Folders
CREATE POLICY IF NOT EXISTS "folders_user_access" ON folders FOR ALL USING (auth.uid() = user_id);

-- Team Members
CREATE POLICY IF NOT EXISTS "team_members_owner_access" ON team_members FOR ALL USING (auth.uid() = owner_id);

-- Custom Domains
CREATE POLICY IF NOT EXISTS "custom_domains_user_access" ON custom_domains FOR ALL USING (auth.uid() = user_id);

-- Automations
CREATE POLICY IF NOT EXISTS "automations_user_access" ON automations FOR ALL USING (auth.uid() = user_id);

-- Automation Logs
CREATE POLICY IF NOT EXISTS "automation_logs_user_access" ON automation_logs FOR ALL USING (
  automation_id IN (SELECT id FROM automations WHERE user_id = auth.uid())
);

-- WhatsApp Config
CREATE POLICY IF NOT EXISTS "whatsapp_config_user_access" ON whatsapp_config FOR ALL USING (auth.uid() = user_id);

-- Notifications
CREATE POLICY IF NOT EXISTS "notifications_user_access" ON notifications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "push_subscriptions_user_access" ON push_subscriptions FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- RESUMO: 18 TABELAS
-- ============================================
-- 1.  profiles            - Perfis de usuário
-- 2.  organizations       - Organizações
-- 3.  organization_members - Membros das organizações
-- 4.  campaigns           - Campanhas de marketing
-- 5.  folders             - Pastas para organizar QR Codes
-- 6.  qrcodes             - QR Codes (8 tipos)
-- 7.  links               - Links curtos
-- 8.  scans               - Rastreamento de scans
-- 9.  forms               - Formulários de captura
-- 10. form_submissions    - Submissões de formulários
-- 11. leads               - Leads capturados
-- 12. team_members        - Membros da equipe
-- 13. custom_domains      - Domínios personalizados
-- 14. automations         - Automações de marketing
-- 15. automation_logs     - Logs de automações
-- 16. whatsapp_config     - Configuração WhatsApp
-- 17. notifications       - Centro de notificações
-- 18. push_subscriptions  - Aparelhos autorizados para alertas Web Push
