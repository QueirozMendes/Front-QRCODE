import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { ensureDeletedAtColumn } from "@/lib/lead-trash"
import { hashPassword } from "@/lib/auth-server"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    await ensureDeletedAtColumn()

    const db = getPool()
    const profileRes = await db.query("SELECT * FROM profiles WHERE id = $1", [user.id])
    const profile = profileRes.rows[0]

    if (!profile) return NextResponse.json({ error: "Perfil não encontrado" }, { status: 404 })

    const [qrRes, scanRes, leadRes] = await Promise.all([
      db.query("SELECT COUNT(*) as count FROM qrcodes WHERE user_id = $1", [user.id]),
      db.query("SELECT COALESCE(SUM(scan_count), 0) as total FROM qrcodes WHERE user_id = $1", [user.id]),
      db.query("SELECT COUNT(*) as count FROM leads WHERE user_id = $1 AND deleted_at IS NULL", [user.id]),
    ])

    const { password_hash, password_reset_token, password_reset_expires_at, ...safeProfile } = profile
    return NextResponse.json({
      profile: safeProfile,
      stats: {
        qrcodes: parseInt(qrRes.rows[0]?.count || "0"),
        scans: parseInt(scanRes.rows[0]?.total || "0"),
        leads: parseInt(leadRes.rows[0]?.count || "0"),
        memberSince: profile.created_at,
      },
    })
  } catch (error: any) {
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

async function updateProfile(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { full_name, avatar_url, notification_preferences } = body

    const db = getPool()
    const updates: string[] = []
    const values: any[] = []
    let idx = 1

    if (full_name !== undefined) { updates.push(`full_name = $${idx++}`); values.push(full_name) }
    if (avatar_url !== undefined) { updates.push(`avatar_url = $${idx++}`); values.push(avatar_url) }
    if (notification_preferences !== undefined) { updates.push(`notification_preferences = $${idx++}`); values.push(JSON.stringify(notification_preferences)) }

    if (updates.length > 0) {
      updates.push(`updated_at = now()`)
      values.push(user.id)
      await db.query(`UPDATE profiles SET ${updates.join(", ")} WHERE id = $${idx}`, values)
    }

    const updated = await db.query("SELECT * FROM profiles WHERE id = $1", [user.id])
    const { password_hash: ph, password_reset_token: prt, password_reset_expires_at: pre, ...safeUpdated } = updated.rows[0]
    return NextResponse.json({ success: true, profile: safeUpdated })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  return updateProfile(request)
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { password, full_name, avatar_url, notification_preferences } = body

    const db = getPool()

    if (password) {
      if (password.length < 6) return NextResponse.json({ error: "A senha deve ter pelo menos 6 caracteres" }, { status: 400 })
      const hash = await hashPassword(password)
      const pwResult = await db.query(
        "UPDATE profiles SET password_hash = $1, must_change_password = FALSE, updated_at = now() WHERE id = $2",
        [hash, user.id]
      )
      console.log(`[PATCH /api/profile] password update for ${user.id}: rowCount=${pwResult.rowCount}`)
      if (!pwResult.rowCount || pwResult.rowCount === 0) {
        return NextResponse.json({ error: "Usuário não encontrado. Faça login novamente." }, { status: 404 })
      }
      if (!full_name && !avatar_url && !notification_preferences) {
        return NextResponse.json({ success: true })
      }
    }

    const updates: string[] = []
    const values: any[] = []
    let idx = 1

    if (full_name !== undefined) { updates.push(`full_name = $${idx++}`); values.push(full_name) }
    if (avatar_url !== undefined) { updates.push(`avatar_url = $${idx++}`); values.push(avatar_url) }
    if (notification_preferences !== undefined) { updates.push(`notification_preferences = $${idx++}`); values.push(JSON.stringify(notification_preferences)) }

    if (updates.length > 0) {
      updates.push(`updated_at = now()`)
      values.push(user.id)
      await db.query(`UPDATE profiles SET ${updates.join(", ")} WHERE id = $${idx}`, values)
    }

    const updated = await db.query("SELECT * FROM profiles WHERE id = $1", [user.id])
    const { password_hash: ph, password_reset_token: prt, password_reset_expires_at: pre, ...safeUpdated } = updated.rows[0]
    return NextResponse.json({ success: true, profile: safeUpdated })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
