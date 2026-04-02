import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { createNotification } from "@/lib/notifications"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user || user.role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const body = await request.json()
    const { title, message, type = "system", link = "/dashboard", target_user_id } = body

    if (!title || !message) {
      return NextResponse.json({ error: "title e message são obrigatórios" }, { status: 400 })
    }

    const db = getPool()

    let userIds: string[] = []

    if (target_user_id && target_user_id !== "all") {
      userIds = [target_user_id]
    } else {
      const usersRes = await db.query("SELECT id FROM profiles")
      userIds = usersRes.rows.map((r: any) => r.id)
    }

    let sent = 0
    for (const uid of userIds) {
      await createNotification({ userId: uid, title, message, type, link })
      sent++
    }

    return NextResponse.json({ success: true, sent })
  } catch (error: any) {
    console.error("Broadcast notification error:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
