import { getPool } from "@/lib/db"

export type NotificationType = "campaign_created" | "scan_milestone" | "new_lead" | "campaign_expiring" | "goal_reached" | "qr_created" | "url_updated" | "info" | "success"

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
