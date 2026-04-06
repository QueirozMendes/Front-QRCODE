import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { name, email, phone, cpf, company, message, campaign_id } = body

    if (!name && !email && !phone) {
      return NextResponse.json(
        { error: "Informe pelo menos nome, email ou telefone para cadastrar o lead." },
        { status: 400 }
      )
    }

    const db = getPool()

    const result = await db.query(
      `INSERT INTO leads (
        user_id, campaign_id, name, email, phone, cpf, company, message,
        source, status, tags, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'manual', 'novo', '["manual"]', now(), now())
      RETURNING *`,
      [
        user.id,
        campaign_id || null,
        name || null,
        email ? String(email).trim().toLowerCase() : null,
        phone || null,
        cpf || null,
        company || null,
        message || null,
      ]
    )

    const lead = result.rows[0]

    if (lead.campaign_id) {
      const campRes = await db.query("SELECT id, name FROM campaigns WHERE id = $1", [lead.campaign_id])
      if (campRes.rows[0]) {
        lead.campaigns = campRes.rows[0]
        lead.campaign_name = campRes.rows[0].name
      }
    }

    return NextResponse.json({ lead })
  } catch (error: any) {
    console.error("Error creating lead:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
