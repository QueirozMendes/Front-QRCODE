import { getPool } from "@/lib/db"

export type NotificationType =
  | "campaign_created" | "scan_milestone" | "new_lead" | "campaign_expiring"
  | "goal_reached" | "qr_created" | "url_updated" | "info" | "success"
  | "error" | "warning" | "system" | "team" | "automation" | "broadcast"
  | "folder" | "domain" | "whatsapp" | "lead" | "signup"

interface CreateNotificationParams {
  userId: string
  title: string
  message: string
  type?: string
  link?: string
}

export async function createNotification({ userId, title, message, type = "info", link = "/dashboard" }: CreateNotificationParams) {
  try {
    const db = getPool()
    await db.query(
      `INSERT INTO notifications (user_id, title, message, type, link, read) VALUES ($1, $2, $3, $4, $5, false)`,
      [userId, title, message, type, link]
    )
  } catch (error) {
    console.error("Error creating notification:", error)
  }
}

export async function ensureSystemNotifications(userId: string) {
  try {
    const db = getPool()
    const systemNotifications = [
      {
        key: "system_v1_0",
        title: "🚀 Bem-vindo ao QR Flow v1.0!",
        message: "O sistema QR Flow está na versão 1.0. Você tem acesso a criação de QR Codes dinâmicos, campanhas, analytics, leads, disparos WhatsApp e muito mais. Explore todas as funcionalidades!",
        type: "system",
        link: "/dashboard",
      },
      {
        key: "system_update_dashboard_v1_0",
        title: "🚀 Atualização do Sistema — V1.0",
        message: "Seu dashboard foi completamente renovado! Novidades desta versão: • Gráfico de Scans dos Últimos 7 Dias — veja a evolução diária dos seus escaneamentos em tempo real • Top QR Codes — ranking dos seus QR Codes com mais scans • Leads Recentes — últimos contatos capturados direto no painel • Status da Conta — seu plano, validade e uso em um único card • Ações Rápidas — acesse Criar QR, Analytics, Disparos WhatsApp, Leads, Pastas e Automações com um clique • Badge V1.0 exibido ao lado do logo em toda a plataforma. Aproveite as novidades!",
        type: "system",
        link: "/dashboard",
      },
    ]
    for (const notif of systemNotifications) {
      const existing = await db.query(
        "SELECT id FROM notifications WHERE user_id = $1 AND title = $2 LIMIT 1",
        [userId, notif.title]
      )
      if (!existing.rows[0]) {
        await createNotification({
          userId,
          title: notif.title,
          message: notif.message,
          type: notif.type,
          link: notif.link,
        })
      }
    }
  } catch (err) {
    console.error("ensureSystemNotifications error:", err)
  }
}

export async function checkAndCreateScanMilestones(userId: string) {
  try {
    const db = getPool()
    const result = await db.query("SELECT COUNT(*) as count FROM scans WHERE user_id = $1", [userId])
    const count = parseInt(result.rows[0]?.count || "0")

    if (!count) return

    const milestones = [10, 50, 100, 250, 500, 1000, 2500, 5000, 10000]
    for (const milestone of milestones) {
      if (count === milestone) {
        const existing = await db.query(
          "SELECT id FROM notifications WHERE user_id = $1 AND title = $2 LIMIT 1",
          [userId, `Meta atingida: ${milestone} scans!`]
        )
        if (!existing.rows[0]) {
          await createNotification({
            userId,
            title: `Meta atingida: ${milestone} scans!`,
            message: `Parabéns! Você atingiu ${milestone.toLocaleString("pt-BR")} scans no total. Continue assim!`,
            type: "success",
            link: "/dashboard/analytics",
          })
        }
        break
      }
    }
  } catch (error) {
    console.error("Error checking scan milestones:", error)
  }
}
