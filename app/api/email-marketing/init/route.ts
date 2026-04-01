import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()

    await db.query(`
      CREATE TABLE IF NOT EXISTS email_campaigns (
        id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid()::text,
        user_id VARCHAR(36) NOT NULL,
        name VARCHAR(255) NOT NULL,
        subject VARCHAR(500) NOT NULL,
        from_name VARCHAR(255) NOT NULL DEFAULT 'QR Flow',
        reply_to VARCHAR(255),
        body_html TEXT NOT NULL DEFAULT '',
        body_blocks JSONB NOT NULL DEFAULT '[]',
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        recipient_source VARCHAR(50) NOT NULL DEFAULT 'leads',
        recipient_campaign_id VARCHAR(36),
        recipient_emails JSONB DEFAULT '[]',
        scheduled_at TIMESTAMPTZ,
        sent_at TIMESTAMPTZ,
        recipient_count INTEGER DEFAULT 0,
        open_count INTEGER DEFAULT 0,
        click_count INTEGER DEFAULT 0,
        bounce_count INTEGER DEFAULT 0,
        unsubscribe_count INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)

    await db.query(`
      CREATE TABLE IF NOT EXISTS email_campaign_recipients (
        id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid()::text,
        campaign_id VARCHAR(36) NOT NULL REFERENCES email_campaigns(id) ON DELETE CASCADE,
        email VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        variables JSONB DEFAULT '{}',
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        sent_at TIMESTAMPTZ,
        opened_at TIMESTAMPTZ,
        clicked_at TIMESTAMPTZ,
        bounced_at TIMESTAMPTZ,
        error_message TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)

    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_email_campaigns_user_id ON email_campaigns(user_id);
      CREATE INDEX IF NOT EXISTS idx_email_campaign_recipients_campaign_id ON email_campaign_recipients(campaign_id);
    `)

    return NextResponse.json({ success: true, message: "Tabelas criadas com sucesso" })
  } catch (error: any) {
    console.error("Error creating email marketing tables:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
