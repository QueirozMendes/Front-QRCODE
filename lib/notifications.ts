import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, key)
}

export type NotificationType = "campaign_created" | "scan_milestone" | "new_lead" | "campaign_expiring" | "goal_reached" | "qr_created" | "url_updated" | "info"

interface CreateNotificationParams {
  userId: string
  title: string
  message: string
  type?: string
  link?: string
}

export async function createNotification({ userId, title, message, type = "info", link = "/dashboard" }: CreateNotificationParams) {
  try {
    const admin = getSupabaseAdmin()
    const { error } = await admin.from("notifications").insert({
      user_id: userId,
      title,
      message,
      type,
      link,
      read: false,
    })
    if (error) {
      console.error("Error creating notification:", error.message)
    }
  } catch (error) {
    console.error("Error creating notification:", error)
  }
}

export async function checkAndCreateScanMilestones(userId: string) {
  try {
    const admin = getSupabaseAdmin()
    const { count } = await admin
      .from("scans")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)

    if (!count) return

    const milestones = [10, 50, 100, 250, 500, 1000, 2500, 5000, 10000]
    for (const milestone of milestones) {
      if (count === milestone) {
        const { data: existing } = await admin
          .from("notifications")
          .select("id")
          .eq("user_id", userId)
          .eq("title", `Meta atingida: ${milestone} scans!`)
          .maybeSingle()

        if (!existing) {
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
