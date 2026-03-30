import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const id = new URL(request.url).searchParams.get("id")
    if (!id) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 })

    const db = getPool()
    const instRes = await db.query(
      "SELECT * FROM whatsapp_instances WHERE id = $1 AND user_id = $2",
      [id, user.id]
    )
    const instance = instRes.rows[0]
    if (!instance) return NextResponse.json({ error: "Instância não encontrada" }, { status: 404 })

    try {
      const res = await fetch(
        `${instance.api_url}/instance/connectionState/${instance.instance_name}`,
        { headers: { apikey: instance.api_key }, signal: AbortSignal.timeout(8000) }
      )
      const data = await res.json()
      const state = data?.instance?.state || data?.state || "close"
      const connected = state === "open"
      const phone = data?.instance?.profileName || data?.profileName || null

      await db.query(
        "UPDATE whatsapp_instances SET status = $1, connected_phone = $2, updated_at = now() WHERE id = $3",
        [connected ? "connected" : "disconnected", phone, id]
      )

      return NextResponse.json({ connected, state, phone })
    } catch {
      await db.query(
        "UPDATE whatsapp_instances SET status = 'disconnected', updated_at = now() WHERE id = $1",
        [id]
      )
      return NextResponse.json({ connected: false, state: "close", phone: null })
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
