import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const search = searchParams.get("search") || ""
    const campaignId = searchParams.get("campaign_id")
    const offset = (page - 1) * limit

    const db = getPool()

    let whereClause = "WHERE l.user_id = $1"
    const params: any[] = [user.id]
    let paramIdx = 2

    if (campaignId) {
      whereClause += ` AND l.campaign_id = $${paramIdx++}`
      params.push(campaignId)
    }
    if (search) {
      whereClause += ` AND (l.name ILIKE $${paramIdx} OR l.email ILIKE $${paramIdx} OR l.phone ILIKE $${paramIdx})`
      params.push(`%${search}%`)
      paramIdx++
    }

    const countRes = await db.query(`SELECT COUNT(*) as count FROM leads l ${whereClause}`, params)
    const totalCount = parseInt(countRes.rows[0]?.count || "0")

    const leadsRes = await db.query(
      `SELECT l.*, c.name as campaign_name FROM leads l
       LEFT JOIN campaigns c ON l.campaign_id = c.id
       ${whereClause} ORDER BY l.created_at DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...params, limit, offset]
    )

    const campaignsRes = await db.query("SELECT id, name FROM campaigns WHERE user_id = $1 ORDER BY name", [user.id])

    const leads = leadsRes.rows
    const withEmail = leads.filter((l: any) => l.email).length
    const withPhone = leads.filter((l: any) => l.phone).length
    const withCompany = leads.filter((l: any) => l.company).length

    return NextResponse.json({
      leads,
      campaigns: campaignsRes.rows,
      totalCount,
      stats: { total: totalCount, withEmail, withPhone, withCompany },
      pagination: { page, limit, totalPages: Math.ceil(totalCount / limit) },
    })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
