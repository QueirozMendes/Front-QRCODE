import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { list_id, contacts } = await request.json()
    if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
      return NextResponse.json({ error: "Lista de contatos inválida" }, { status: 400 })
    }
    if (contacts.length > 5000) {
      return NextResponse.json({ error: "Máximo de 5.000 contatos por importação" }, { status: 400 })
    }

    const db = getPool()
    let inserted = 0
    let skipped = 0

    for (const c of contacts) {
      const phone = String(c.phone || c.telefone || c.number || "").replace(/\D/g, "")
      if (phone.length < 10) { skipped++; continue }

      const name = String(c.name || c.nome || "").trim() || null
      const email = String(c.email || "").trim() || null

      try {
        await db.query(
          `INSERT INTO contacts (user_id, list_id, name, phone, email)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT DO NOTHING`,
          [user.id, list_id || null, name, phone, email]
        )
        inserted++
      } catch { skipped++ }
    }

    return NextResponse.json({ success: true, inserted, skipped })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
