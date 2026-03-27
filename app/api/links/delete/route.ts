import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { qrcodeId } = await request.json()
    if (!qrcodeId) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const db = getPool()
    const qr = await db.query("SELECT id FROM qrcodes WHERE id = $1 AND user_id = $2", [qrcodeId, user.id])
    if (!qr.rows[0]) return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 })

    await db.query("DELETE FROM links WHERE qrcode_id = $1", [qrcodeId])
    await db.query("DELETE FROM scans WHERE qrcode_id = $1", [qrcodeId])
    await db.query("DELETE FROM qrcodes WHERE id = $1", [qrcodeId])

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
