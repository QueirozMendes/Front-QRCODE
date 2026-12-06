import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser, getPool } from "@/lib/db"

export const dynamic = "force-dynamic"

/** Attribution based on explicit qrcode_id only. No inferred scan-to-lead conversion. */
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    const db = getPool()
    const result = await db.query(
      `SELECT q.id, q.name, q.short_code, COALESCE(q.scan_count, 0)::int AS scans,
              COUNT(l.id)::int AS attributed_leads
         FROM qrcodes q
         LEFT JOIN leads l ON l.qrcode_id = q.id AND l.user_id = q.user_id
          AND l.deleted_at IS NULL
         WHERE q.user_id = $1
         GROUP BY q.id, q.name, q.short_code, q.scan_count
         ORDER BY attributed_leads DESC, scans DESC
         LIMIT 20`,
      [user.id],
    )
    const totals = await db.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE l.qrcode_id IS NOT NULL AND q.id IS NOT NULL)::int AS attributed
         FROM leads l
         LEFT JOIN qrcodes q ON q.id = l.qrcode_id AND q.user_id = l.user_id
         WHERE l.user_id = $1 AND l.deleted_at IS NULL`,
      [user.id],
    )
    return NextResponse.json(
      { qrcodes: result.rows, leads: totals.rows[0], note: "Atribuição explícita por QR Code; scans não representam visitantes únicos." },
      { headers: { "Cache-Control": "private, no-store" } },
    )
  } catch {
    return NextResponse.json({ error: "Não foi possível carregar a atribuição" }, { status: 500 })
  }
}
