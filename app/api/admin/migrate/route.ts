import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { secret, newUserId, campaigns, qrcodes, links } = body

    const expectedSecret = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!expectedSecret || secret !== expectedSecret) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const db = getPool()
    const results: Record<string, number | string[]> = { campaigns: 0, qrcodes: 0, links: 0, errors: [] }

    // Ensure tables exist with correct schema
    await db.query(`
      CREATE TABLE IF NOT EXISTS campaigns (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        organization_id UUID,
        name TEXT,
        description TEXT,
        status TEXT DEFAULT 'active',
        ga_tracking_id TEXT,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `)

    await db.query(`
      CREATE TABLE IF NOT EXISTS qrcodes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        campaign_id UUID,
        user_id UUID,
        organization_id UUID,
        folder_id UUID,
        name TEXT,
        destination_url TEXT,
        short_code TEXT UNIQUE,
        qr_data TEXT,
        qr_color TEXT,
        qr_bg_color TEXT,
        qr_style TEXT,
        qr_corner_style TEXT,
        qr_corner_dot_style TEXT,
        qr_gradient TEXT,
        logo_url TEXT,
        is_dynamic BOOLEAN DEFAULT true,
        scan_count INTEGER DEFAULT 0,
        qr_type TEXT,
        qr_type_data JSONB DEFAULT '{}',
        template_id TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `)

    await db.query(`
      CREATE TABLE IF NOT EXISTS links (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        qrcode_id UUID,
        user_id UUID,
        organization_id UUID,
        short_code TEXT UNIQUE,
        destination_url TEXT,
        title TEXT,
        click_count INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `)

    // Migrate campaigns
    for (const c of (campaigns || [])) {
      try {
        await db.query(`
          INSERT INTO campaigns (id, user_id, name, description, status, ga_tracking_id, metadata, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          ON CONFLICT (id) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            status = EXCLUDED.status,
            ga_tracking_id = EXCLUDED.ga_tracking_id,
            updated_at = EXCLUDED.updated_at
        `, [c.id, newUserId, c.name, c.description || null, c.status || 'active', c.ga_tracking_id || null, JSON.stringify(c.metadata || {}), c.created_at, c.updated_at])
        results.campaigns = (results.campaigns as number) + 1
      } catch (e: any) {
        (results.errors as string[]).push(`Campaign ${c.id}: ${e.message}`)
      }
    }

    // Migrate qrcodes
    for (const q of (qrcodes || [])) {
      try {
        await db.query(`
          INSERT INTO qrcodes (id, campaign_id, user_id, name, destination_url, short_code, qr_color, qr_bg_color, qr_style, qr_corner_style, qr_gradient, is_dynamic, scan_count, qr_type, qr_type_data, template_id, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
          ON CONFLICT (id) DO UPDATE SET
            destination_url = EXCLUDED.destination_url,
            scan_count = EXCLUDED.scan_count,
            short_code = EXCLUDED.short_code,
            updated_at = EXCLUDED.updated_at
        `, [q.id, q.campaign_id, newUserId, q.name, q.destination_url, q.short_code, q.qr_color || '#000000', q.qr_bg_color || '#ffffff', q.qr_style || 'rounded', q.qr_corner_style || null, q.qr_gradient || null, q.is_dynamic !== false, q.scan_count || 0, q.qr_type || 'url', JSON.stringify(q.qr_type_data || {}), q.template_id || null, q.created_at, q.updated_at])
        results.qrcodes = (results.qrcodes as number) + 1
      } catch (e: any) {
        (results.errors as string[]).push(`QRCode ${q.short_code}: ${e.message}`)
      }
    }

    // Migrate links
    for (const l of (links || [])) {
      try {
        await db.query(`
          INSERT INTO links (id, qrcode_id, user_id, short_code, destination_url, title, click_count, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          ON CONFLICT (id) DO UPDATE SET
            destination_url = EXCLUDED.destination_url,
            title = EXCLUDED.title,
            updated_at = EXCLUDED.updated_at
        `, [l.id, l.qrcode_id, newUserId, l.short_code, l.destination_url, l.title, l.click_count || 0, l.created_at, l.updated_at])
        results.links = (results.links as number) + 1
      } catch (e: any) {
        (results.errors as string[]).push(`Link ${l.short_code}: ${e.message}`)
      }
    }

    return NextResponse.json({ success: true, results })
  } catch (error: any) {
    console.error("Migration error:", error)
    return NextResponse.json({ error: "Erro: " + error.message }, { status: 500 })
  }
}
