import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { qrcodeId, newUrl } = await request.json()
    if (!qrcodeId || !newUrl) return NextResponse.json({ error: "ID do QR Code e nova URL são obrigatórios" }, { status: 400 })

    const db = getPool()
    const qrcode = await db.query("SELECT id, user_id, short_code FROM qrcodes WHERE id = $1", [qrcodeId])
    if (!qrcode.rows[0]) return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 })
    if (qrcode.rows[0].user_id !== user.id) return NextResponse.json({ error: "Sem permissão" }, { status: 403 })

    await db.query("UPDATE qrcodes SET destination_url = $1, updated_at = now() WHERE id = $2", [newUrl, qrcodeId])
    await db.query("UPDATE links SET destination_url = $1 WHERE qrcode_id = $2", [newUrl, qrcodeId]).catch(() => {})

    const updated = await db.query("SELECT * FROM qrcodes WHERE id = $1", [qrcodeId])

    return NextResponse.json({ success: true, updated: updated.rows[0], verified_url: updated.rows[0]?.destination_url })
  } catch (error: any) {
    console.error("Error updating URL:", error)
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
