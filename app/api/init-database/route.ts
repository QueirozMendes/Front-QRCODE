import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

async function requireSetupAdmin(request: NextRequest) {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Endpoint de configuração desativado em produção" }, { status: 403 })
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
  const profile = await getPool().query("SELECT role FROM profiles WHERE id = $1", [user.id])
  if (profile.rows[0]?.role !== "master") return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
  return null
}

async function executeSql(supabaseUrl: string, serviceKey: string, sql: string) {
  const projectRef = supabaseUrl.replace('https://', '').replace('.supabase.co', '')
  
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': serviceKey,
      'Authorization': `Bearer ${serviceKey}`,
      'Prefer': 'return=minimal',
    },
    body: JSON.stringify({}),
  })

  return response
}

export async function POST(request: NextRequest) {
  try {
    const denial = await requireSetupAdmin(request)
    if (denial) return denial
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const dbPassword = process.env.SUPABASE_DB_PASSWORD
    
    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        { error: "Variáveis de ambiente do Supabase não configuradas" },
        { status: 500 }
      )
    }

    const projectRef = supabaseUrl.replace('https://', '').replace('.supabase.co', '')

    const sqlStatements = `
-- 1. CRIAR TABELA DE PERFIS
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'master')),
  subscription TEXT DEFAULT 'trial' CHECK (subscription IN ('trial', 'start', 'avancado', 'master_hub')),
  organization_id UUID,
  trial_ends_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '3 days'),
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

-- 5. CRIAR TABELA DE SCANS
CREATE TABLE IF NOT EXISTS scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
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

-- 6. CRIAR TABELA DE LEADS
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qrcode_id UUID REFERENCES qrcodes(id) ON DELETE SET NULL,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID,
  name TEXT,
  email TEXT,
  phone TEXT,
  company TEXT,
  message TEXT,
  score INTEGER DEFAULT 0,
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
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

-- 8. CRIAR TABELA DE SUBMISSÕES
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

-- 10. ÍNDICES
CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_campaign_id ON qrcodes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_short_code ON qrcodes(short_code);
CREATE INDEX IF NOT EXISTS idx_links_short_code ON links(short_code);
CREATE INDEX IF NOT EXISTS idx_scans_qrcode_id ON scans(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_scans_campaign_id ON scans(campaign_id);
CREATE INDEX IF NOT EXISTS idx_scans_scanned_at ON scans(scanned_at);
CREATE INDEX IF NOT EXISTS idx_leads_campaign_id ON leads(campaign_id);

-- 11. RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE qrcodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE links ENABLE ROW LEVEL SECURITY;
ALTER TABLE scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE form_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

-- 12. POLÍTICAS RLS
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can view own campaigns" ON campaigns;
CREATE POLICY "Users can view own campaigns" ON campaigns FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create campaigns" ON campaigns;
CREATE POLICY "Users can create campaigns" ON campaigns FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own campaigns" ON campaigns;
CREATE POLICY "Users can update own campaigns" ON campaigns FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own campaigns" ON campaigns;
CREATE POLICY "Users can delete own campaigns" ON campaigns FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own qrcodes" ON qrcodes;
CREATE POLICY "Users can view own qrcodes" ON qrcodes FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create qrcodes" ON qrcodes;
CREATE POLICY "Users can create qrcodes" ON qrcodes FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own qrcodes" ON qrcodes;
CREATE POLICY "Users can update own qrcodes" ON qrcodes FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own qrcodes" ON qrcodes;
CREATE POLICY "Users can delete own qrcodes" ON qrcodes FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own links" ON links;
CREATE POLICY "Users can view own links" ON links FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create links" ON links;
CREATE POLICY "Users can create links" ON links FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone can insert scans" ON scans;
CREATE POLICY "Anyone can insert scans" ON scans FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Users can view scans of their qrcodes" ON scans;
CREATE POLICY "Users can view scans of their qrcodes" ON scans FOR SELECT USING (
  EXISTS (SELECT 1 FROM qrcodes WHERE qrcodes.id = scans.qrcode_id AND qrcodes.user_id = auth.uid())
);

DROP POLICY IF EXISTS "Users can view own leads" ON leads;
CREATE POLICY "Users can view own leads" ON leads FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create leads" ON leads;
CREATE POLICY "Users can create leads" ON leads FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role full access profiles" ON profiles;
CREATE POLICY "Service role full access profiles" ON profiles FOR ALL USING (true) WITH CHECK (true);

-- 13. TRIGGER PARA CRIAR PERFIL AUTOMATICAMENTE
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 14. FUNÇÃO PARA GERAR SHORT CODE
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
    `.trim()

    const pgUrl = `postgresql://postgres.${projectRef}:${dbPassword}@aws-0-sa-east-1.pooler.supabase.com:6543/postgres`
    
    const { execSync } = require('child_process')
    
    const tempFile = '/tmp/init_db.sql'
    require('fs').writeFileSync(tempFile, sqlStatements)
    
    try {
      const result = execSync(`psql "${pgUrl}" -f ${tempFile} 2>&1`, { 
        timeout: 30000,
        encoding: 'utf-8' 
      })
      
      return NextResponse.json({
        success: true,
        message: "Banco de dados configurado com sucesso!",
        details: result.substring(0, 500),
      })
    } catch (psqlError: any) {
      return NextResponse.json({
        connected: true,
        method: "psql_failed",
        message: "Não foi possível executar via psql. Por favor, copie o script SQL e execute no SQL Editor do Supabase.",
        script_url: "/api/init-database/sql",
        error: psqlError.message?.substring(0, 300),
      }, { status: 500 })
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: "Erro ao configurar banco", details: error.message },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const denial = await requireSetupAdmin(request)
    if (denial) return denial
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({ error: "Variáveis não configuradas" }, { status: 500 })
    }

    const { createClient } = require("@supabase/supabase-js")
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const { data, error } = await supabase.from('profiles').select('id, email, role').limit(5)

    if (error && error.message.includes('does not exist')) {
      return NextResponse.json({
        connected: true,
        tables_exist: false,
        message: "Conectado ao Supabase! Tabelas ainda não criadas.",
      })
    }

    return NextResponse.json({
      connected: true,
      tables_exist: !error,
      message: error ? `Erro: ${error.message}` : "Banco configurado e funcionando!",
      profiles: data || [],
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
