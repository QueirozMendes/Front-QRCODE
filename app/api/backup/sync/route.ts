import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { syncTableFromSupabase, getBackupStats, type BackupTableName } from "@/lib/replit-db"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Supabase not configured")
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

async function getAuthUser(request: NextRequest) {
  const authHeader = request.headers.get("Authorization")
  if (!authHeader?.startsWith("Bearer ")) return null
  const token = authHeader.split(" ")[1]
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  })
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

const SYNC_TABLES: BackupTableName[] = [
  "profiles", "campaigns", "folders", "qrcodes", "links",
  "scans", "leads", "team_members", "notifications",
  "whatsapp_config", "custom_domains", "automations", "automation_logs"
]

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const admin = getSupabaseAdmin()
    const { data: profile } = await admin
      .from("profiles")
      .select("email")
      .eq("id", user.id)
      .single()

    if (profile?.email !== "gabrielmqueiroz12@gmail.com") {
      return NextResponse.json({ error: "Acesso negado. Apenas o administrador pode sincronizar." }, { status: 403 })
    }

    const body = await request.json().catch(() => ({}))
    const tablesToSync: BackupTableName[] = body.tables && body.tables.length > 0
      ? body.tables.filter((t: string) => SYNC_TABLES.includes(t as BackupTableName))
      : SYNC_TABLES

    const results: Record<string, any> = {}
    let totalInserted = 0
    let totalUpdated = 0
    let totalErrors = 0

    for (const table of tablesToSync) {
      const { data, error } = await admin
        .from(table)
        .select("*")
        .order("created_at", { ascending: true })

      if (error) {
        results[table] = { error: error.message }
        totalErrors++
        continue
      }

      const syncResult = await syncTableFromSupabase(table, data || [])
      results[table] = {
        total_rows: data?.length || 0,
        inserted: syncResult.inserted,
        updated: syncResult.updated,
        errors: syncResult.errors
      }
      totalInserted += syncResult.inserted
      totalUpdated += syncResult.updated
      totalErrors += syncResult.errors
    }

    return NextResponse.json({
      success: true,
      synced_at: new Date().toISOString(),
      summary: {
        tables_synced: tablesToSync.length,
        total_inserted: totalInserted,
        total_updated: totalUpdated,
        total_errors: totalErrors
      },
      details: results
    })
  } catch (error: any) {
    console.error("[Backup Sync] Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const admin = getSupabaseAdmin()
    const { data: profile } = await admin
      .from("profiles")
      .select("email")
      .eq("id", user.id)
      .single()

    if (profile?.email !== "gabrielmqueiroz12@gmail.com") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const stats = await getBackupStats()
    return NextResponse.json({ stats, checked_at: new Date().toISOString() })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
