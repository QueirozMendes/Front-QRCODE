import { getPool } from "@/lib/db"
import { sendQrBlockedEmail } from "@/lib/gmail"

const PAID_PLANS = ["start", "avancado", "master_hub"]

export async function checkUserSubscription(userId: string): Promise<{
  active: boolean
  reason?: string
}> {
  try {
    const db = getPool()
    const res = await db.query(
      `SELECT role, subscription, subscription_status, subscription_ends_at, trial_ends_at, email, full_name
       FROM profiles WHERE id = $1 LIMIT 1`,
      [userId]
    )
    const profile = res.rows[0]
    if (!profile) return { active: false, reason: "user_not_found" }

    if (profile.role === "master") return { active: true }

    if (PAID_PLANS.includes(profile.subscription)) {
      // Grandfather legacy users: treat null/empty subscription_status as active
      // (data created before the strict status flow). Only block explicit non-active states.
      const statusOk = !profile.subscription_status || profile.subscription_status === "active"
      if (!statusOk) {
        return { active: false, reason: `subscription_${profile.subscription_status}` }
      }
      // Validate subscription_ends_at — yearly one-time payments and stale monthly
      // subscriptions must expire when the period ends, not give lifetime access.
      if (profile.subscription_ends_at) {
        const endDate = new Date(profile.subscription_ends_at)
        if (endDate <= new Date()) {
          return { active: false, reason: "subscription_expired" }
        }
      }
      return { active: true }
    }

    if (profile.subscription === "trial") {
      const trialEnd = profile.trial_ends_at ? new Date(profile.trial_ends_at) : null
      if (trialEnd && trialEnd > new Date()) return { active: true }
      return { active: false, reason: "trial_expired" }
    }

    return { active: false, reason: "no_active_plan" }
  } catch {
    return { active: true }
  }
}

export async function notifyQrBlocked(data: {
  userId: string
  campaignName: string
  campaignId?: string
}): Promise<void> {
  try {
    const db = getPool()

    const existing = await db.query(
      `SELECT id FROM notifications
       WHERE user_id = $1 AND type = 'qr_block_warning' AND created_at > now() - interval '24 hours'
       LIMIT 1`,
      [data.userId]
    )
    if (existing.rows[0]) return

    const profileRes = await db.query(
      "SELECT email, full_name, trial_ends_at FROM profiles WHERE id = $1 LIMIT 1",
      [data.userId]
    )
    const profile = profileRes.rows[0]
    if (!profile) return

    await db.query(
      `INSERT INTO notifications (user_id, title, message, type, link, metadata)
       VALUES ($1, $2, $3, 'qr_block_warning', '/precos', $4)`,
      [
        data.userId,
        "Seu QR Code foi bloqueado",
        `O QR code da campanha "${data.campaignName}" foi bloqueado por falta de plano ativo. Regularize para reativar.`,
        JSON.stringify({ campaign_name: data.campaignName, campaign_id: data.campaignId }),
      ]
    )

    const trialDate = profile.trial_ends_at
      ? new Date(profile.trial_ends_at).toLocaleDateString("pt-BR")
      : "expirado"

    await sendQrBlockedEmail({
      to: profile.email,
      userName: profile.full_name || "usuário",
      campaignName: data.campaignName,
      trialEndedAt: trialDate,
    })
  } catch (err) {
    console.error("[notifyQrBlocked] Erro:", err)
  }
}
