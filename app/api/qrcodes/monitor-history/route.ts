import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser, getPool } from "@/lib/db"

export const dynamic = "force-dynamic"

const noStore = { "Cache-Control": "private, no-store" }
const MAX_PAGE_SIZE = 50

export async function GET(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401, headers: noStore })

  // Explicit opt-in only AFTER the proposed schema and tenant isolation are reviewed.
  if (process.env.QRFLOW_MONITOR_HISTORY_ENABLED !== "true") {
    return NextResponse.json(
      { enabled: false, items: [], message: "Histórico ainda não disponível" },
      { status: 503, headers: noStore },
    )
  }

  const { searchParams } = new URL(request.url)
  const qrCodeId = searchParams.get("qrcodeId")
  const pageRaw = searchParams.get("page") ?? "1"
  const sizeRaw = searchParams.get("pageSize") ?? "20"
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

  if (!qrCodeId || !uuid.test(qrCodeId) || !/^[1-9]\d*$/.test(pageRaw) || !/^[1-9]\d*$/.test(sizeRaw)) {
    return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400, headers: noStore })
  }
  const page = Number(pageRaw)
  const pageSize = Number(sizeRaw)
  if (!Number.isSafeInteger(page) || !Number.isSafeInteger(pageSize) || pageSize > MAX_PAGE_SIZE || page > 10000) {
    return NextResponse.json({ error: "Paginação inválida" }, { status: 400, headers: noStore })
  }
  try {
    const db = getPool()
    // Never trust caller-supplied tenant IDs. Ownership enforced in the same query.
    const result = await db.query(
      `SELECT h.id, h.checked_at, h.state, h.http_status, h.duration_ms, h.reason_code
         FROM qr_destination_checks h
         JOIN qrcodes q ON q.id = h.qrcode_id AND q.user_id = h.user_id
         WHERE q.id = $1 AND q.user_id = $2
         ORDER BY h.checked_at DESC, h.id DESC
         LIMIT $3 OFFSET $4`,
      [qrCodeId, user.id, pageSize, (page - 1) * pageSize],
    )
    return NextResponse.json(
      { enabled: true, items: result.rows, page, pageSize, hasMore: result.rows.length === pageSize },
      { headers: noStore },
    )
  } catch {
    return NextResponse.json({ error: "Histórico indisponível" }, { status: 503, headers: noStore })
  }
}
