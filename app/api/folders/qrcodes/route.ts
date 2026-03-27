import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const folderId = new URL(request.url).searchParams.get("folder_id")
    const db = getPool()

    let result
    if (folderId) {
      result = await db.query("SELECT * FROM qrcodes WHERE user_id = $1 AND folder_id = $2 ORDER BY created_at DESC", [user.id, folderId])
    } else {
      result = await db.query("SELECT * FROM qrcodes WHERE user_id = $1 ORDER BY created_at DESC", [user.id])
    }

    return NextResponse.json({ qrcodes: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { qrcodeId, folderId } = await request.json()
    if (!qrcodeId) return NextResponse.json({ error: "QR Code ID obrigatório" }, { status: 400 })

    const db = getPool()
    await db.query("UPDATE qrcodes SET folder_id = $1 WHERE id = $2 AND user_id = $3", [folderId || null, qrcodeId, user.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
