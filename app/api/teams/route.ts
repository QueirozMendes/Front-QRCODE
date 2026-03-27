import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { sendTeamInviteEmail } from "@/lib/gmail"

async function getAuthUserLocal(request: NextRequest) {
  const { getAuthUser } = await import("@/lib/db")
  return getAuthUser(request)
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const members = await db.query(
      "SELECT * FROM team_members WHERE owner_id = $1 ORDER BY created_at DESC",
      [user.id]
    )
    return NextResponse.json({ members: members.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { email, name, role, permissions } = body

    if (!email || !role) return NextResponse.json({ error: "Email e função são obrigatórios" }, { status: 400 })

    const db = getPool()

    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    const inviteCode = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => chars[b % chars.length]).join("")

    const ownerRes = await db.query("SELECT full_name, email FROM profiles WHERE id = $1", [user.id])
    const owner = ownerRes.rows[0]

    const memberRes = await db.query(
      `INSERT INTO team_members (owner_id, email, name, role, permissions, status, invite_code, invited_at)
       VALUES ($1, $2, $3, $4, $5, 'pending', $6, now()) RETURNING *`,
      [user.id, email, name || null, role, JSON.stringify(permissions || {}), inviteCode]
    )
    const member = memberRes.rows[0]

    sendTeamInviteEmail({
      inviteeEmail: email,
      ownerName: owner?.full_name || owner?.email || "",
      ownerEmail: owner?.email || "",
      role,
      permissions: permissions || {},
      inviteCode,
    }).catch(() => {})

    return NextResponse.json({ member })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { id, role, permissions, status } = await request.json()
    if (!id) return NextResponse.json({ error: "ID é obrigatório" }, { status: 400 })

    const db = getPool()
    const updates: string[] = ["updated_at = now()"]
    const values: any[] = []
    let idx = 1

    if (role) { updates.push(`role = $${idx++}`); values.push(role) }
    if (permissions) { updates.push(`permissions = $${idx++}`); values.push(JSON.stringify(permissions)) }
    if (status) { updates.push(`status = $${idx++}`); values.push(status) }

    values.push(id, user.id)
    const result = await db.query(
      `UPDATE team_members SET ${updates.join(", ")} WHERE id = $${idx} AND owner_id = $${idx + 1} RETURNING *`,
      values
    )
    return NextResponse.json({ member: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const id = new URL(request.url).searchParams.get("id")
    if (!id) return NextResponse.json({ error: "ID é obrigatório" }, { status: 400 })

    const db = getPool()
    await db.query("DELETE FROM team_members WHERE id = $1 AND owner_id = $2", [id, user.id])
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
