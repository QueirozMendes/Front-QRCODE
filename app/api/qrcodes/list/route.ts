import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

    const db = getPool()
    const result = await db.query(
      "SELECT id, name, short_code FROM qrcodes WHERE user_id = $1 ORDER BY name ASC",
      [user.id]
    )
    return NextResponse.json({ qrcodes: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
