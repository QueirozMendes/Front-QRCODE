import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { hashPassword } from "@/lib/auth-server"

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"
  let pass = ""
  for (let i = 0; i < 12; i++) pass += chars[Math.floor(Math.random() * chars.length)]
  return pass
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const profileRes = await db.query("SELECT role FROM profiles WHERE id = $1", [user.id])
    if (!profileRes.rows[0] || profileRes.rows[0].role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const { userId, action, data } = await request.json()
    if (!userId || !action) return NextResponse.json({ error: "userId e action são obrigatórios" }, { status: 400 })

    const targetRes = await db.query("SELECT id, role, email, full_name FROM profiles WHERE id = $1", [userId])
    if (!targetRes.rows[0]) return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })

    const target = targetRes.rows[0]
    if (target.role === "master") return NextResponse.json({ error: "Não é possível alterar a conta CEO" }, { status: 403 })

    switch (action) {
      case "change_subscription": {
        const { subscription } = data
        if (!subscription) return NextResponse.json({ error: "Plano é obrigatório" }, { status: 400 })
        await db.query("UPDATE profiles SET subscription = $1, updated_at = NOW() WHERE id = $2", [subscription, userId])
        return NextResponse.json({ success: true, message: "Plano atualizado com sucesso" })
      }

      case "extend_trial": {
        const { days } = data
        const d = parseInt(days) || 7
        const newEndsAt = new Date(Date.now() + d * 24 * 60 * 60 * 1000)
        await db.query(
          "UPDATE profiles SET subscription = 'trial', trial_ends_at = $1, updated_at = NOW() WHERE id = $2",
          [newEndsAt, userId]
        )
        return NextResponse.json({ success: true, message: `Trial estendido por ${d} dias` })
      }

      case "force_reset_password": {
        const tempPassword = generateTempPassword()
        const hash = await hashPassword(tempPassword)
        await db.query(
          "UPDATE profiles SET password_hash = $1, must_change_password = TRUE, updated_at = NOW() WHERE id = $2",
          [hash, userId]
        )
        return NextResponse.json({ success: true, message: "Senha redefinida — usuário deverá criar nova senha no próximo login", tempPassword })
      }

      case "change_role": {
        const { role } = data
        if (!["admin", "user"].includes(role)) return NextResponse.json({ error: "Cargo inválido" }, { status: 400 })
        await db.query("UPDATE profiles SET role = $1, updated_at = NOW() WHERE id = $2", [role, userId])
        return NextResponse.json({ success: true, message: "Cargo atualizado com sucesso" })
      }

      case "change_name": {
        const { full_name } = data
        if (!full_name?.trim()) return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 })
        await db.query("UPDATE profiles SET full_name = $1, updated_at = NOW() WHERE id = $2", [full_name.trim(), userId])
        return NextResponse.json({ success: true, message: "Nome atualizado com sucesso" })
      }

      case "delete_user": {
        await db.query("DELETE FROM profiles WHERE id = $1", [userId])
        return NextResponse.json({ success: true, message: "Usuário excluído permanentemente" })
      }

      default:
        return NextResponse.json({ error: "Ação inválida" }, { status: 400 })
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Erro interno" }, { status: 500 })
  }
}
