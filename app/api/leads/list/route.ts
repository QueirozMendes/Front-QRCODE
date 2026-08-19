import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const search = searchParams.get("search") || ""
    const isExport = searchParams.get("export") === "true"

    const campaignId = searchParams.get("campaign_id") || searchParams.get("campaign") || ""
    const campaignSearch = searchParams.get("campaign_name") || ""

    const offset = (page - 1) * limit

    await ensureDeletedAtColumn()
    const db = getPool()

    let whereClause = "WHERE l.user_id = $1 AND l.deleted_at IS NULL"
    const params: any[] = [user.id]
    let paramIdx = 2

    if (campaignId && campaignId !== "all") {
      whereClause += ` AND l.campaign_id = $${paramIdx++}`
      params.push(campaignId)
    }

    if (campaignSearch) {
      whereClause += ` AND c.name ILIKE $${paramIdx++}`
      params.push(`%${campaignSearch}%`)
    }

    if (search) {
      whereClause += ` AND (l.name ILIKE $${paramIdx} OR l.email ILIKE $${paramIdx} OR l.phone ILIKE $${paramIdx} OR l.company ILIKE $${paramIdx} OR c.name ILIKE $${paramIdx})`
      params.push(`%${search}%`)
      paramIdx++
    }

    const baseQuery = `FROM leads l LEFT JOIN campaigns c ON l.campaign_id = c.id ${whereClause}`

    const countRes = await db.query(`SELECT COUNT(*) as count ${baseQuery}`, params)
    const totalCount = parseInt(countRes.rows[0]?.count || "0")

    const actualLimit = isExport ? 10000 : limit

    const leadsRes = await db.query(
      `SELECT l.*, c.name as campaign_name, c.id as campaign_id_ref,
              json_build_object('id', c.id, 'name', c.name) as campaigns
       ${baseQuery}
       ORDER BY l.created_at DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...params, actualLimit, isExport ? 0 : offset]
    )

    const campaignsRes = await db.query(
      "SELECT id, name FROM campaigns WHERE user_id = $1 ORDER BY name",
      [user.id]
    )

    const leads = leadsRes.rows.map((l: any) => ({
      ...l,
      campaigns: l.campaign_name ? { id: l.campaign_id, name: l.campaign_name } : null,
    }))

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
    console.error("Error listing leads:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
