import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const profileRes = await db.query("SELECT role FROM profiles WHERE id = $1", [user.id])
    if (!profileRes.rows[0] || profileRes.rows[0].role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const { fromUserId, toUserId, campaignIds } = await request.json()

    if (!fromUserId || !toUserId || !Array.isArray(campaignIds) || campaignIds.length === 0) {
      return NextResponse.json({ error: "Dados inválidos" }, { status: 400 })
    }

    const [fromCheck, toCheck] = await Promise.all([
      db.query("SELECT id FROM profiles WHERE id = $1", [fromUserId]),
      db.query("SELECT id FROM profiles WHERE id = $1", [toUserId]),
    ])
    if (!fromCheck.rows[0] || !toCheck.rows[0]) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })
    }

    let transferred = 0
    for (const campaignId of campaignIds) {
      const qrRes = await db.query(
        "SELECT id FROM qrcodes WHERE campaign_id = $1 AND user_id = $2",
        [campaignId, fromUserId]
      )
      await db.query(
        "UPDATE campaigns SET user_id = $1 WHERE id = $2 AND user_id = $3",
        [toUserId, campaignId, fromUserId]
      )
      for (const qr of qrRes.rows) {
        await db.query("UPDATE qrcodes SET user_id = $1 WHERE id = $2", [toUserId, qr.id])
        await db.query("UPDATE scans SET user_id = $1 WHERE qrcode_id = $2", [toUserId, qr.id])
        await db.query("UPDATE leads SET user_id = $1 WHERE qrcode_id = $2", [toUserId, qr.id])
      }
      transferred++
    }

    return NextResponse.json({ success: true, transferred })
  } catch (error: any) {
    console.error("Transfer error:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const profileRes = await db.query("SELECT role FROM profiles WHERE id = $1", [user.id])
    if (!profileRes.rows[0] || profileRes.rows[0].role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    if (!userId) return NextResponse.json({ error: "userId obrigatório" }, { status: 400 })

    const campaigns = await db.query(
      `SELECT c.id, c.name, c.is_active,
        (SELECT COUNT(*) FROM qrcodes WHERE campaign_id = c.id) AS qr_count,
        (SELECT COALESCE(SUM(scan_count),0) FROM qrcodes WHERE campaign_id = c.id) AS scan_count
       FROM campaigns c
       WHERE c.user_id = $1
       ORDER BY c.name`,
      [userId]
    )

    return NextResponse.json({ campaigns: campaigns.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
