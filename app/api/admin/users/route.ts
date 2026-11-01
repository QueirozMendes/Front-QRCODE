import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()

    const profileRes = await db.query("SELECT role FROM profiles WHERE id = $1", [user.id])
    const profile = profileRes.rows[0]
    if (!profile || profile.role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const users = await db.query(`
      SELECT
        p.id,
        p.email,
        p.full_name,
        p.cpf,
        p.role,
        p.subscription,
        p.trial_ends_at,
        p.trial_qrcodes_created,
        p.trial_qrcodes_limit,
        p.trial_campaigns_created,
        p.trial_campaigns_limit,
        p.created_at,
        p.updated_at,
        (SELECT COUNT(*) FROM campaigns WHERE user_id = p.id) AS campaign_count,
        (SELECT COUNT(*) FROM qrcodes WHERE user_id = p.id) AS qrcode_count,
        (SELECT COALESCE(SUM(scan_count), 0) FROM qrcodes WHERE user_id = p.id) AS total_scans,
        (SELECT COUNT(*) FROM leads WHERE user_id = p.id) AS lead_count
      FROM profiles p
      ORDER BY p.created_at DESC
    `)

    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const allUsers = users.rows
    const stats = {
      total: allUsers.length,
      newThisWeek: allUsers.filter((u: any) => new Date(u.created_at) >= weekAgo).length,
      newThisMonth: allUsers.filter((u: any) => new Date(u.created_at) >= monthAgo).length,
      trial: allUsers.filter((u: any) => u.subscription === "trial").length,
      active: allUsers.filter((u: any) => ["start", "avancado", "master_hub"].includes(u.subscription)).length,
      expired: allUsers.filter((u: any) => {
        if (u.role === "master") return false
        if (["start", "avancado", "master_hub"].includes(u.subscription)) return false
        return !u.trial_ends_at || new Date(u.trial_ends_at) < now
      }).length,
      totalCampaigns: allUsers.reduce((s: number, u: any) => s + parseInt(u.campaign_count || "0"), 0),
      totalQrcodes: allUsers.reduce((s: number, u: any) => s + parseInt(u.qrcode_count || "0"), 0),
      totalScans: allUsers.reduce((s: number, u: any) => s + parseInt(u.total_scans || "0"), 0),
      totalLeads: allUsers.reduce((s: number, u: any) => s + parseInt(u.lead_count || "0"), 0),
    }

    return NextResponse.json({ users: allUsers, stats })
  } catch (error: any) {
    console.error("Admin users error:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
