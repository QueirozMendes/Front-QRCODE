import { type NextRequest, NextResponse } from "next/server"
import { getPaymentStatus, getSubscriptionStatus } from "@/lib/mercadopago"
import { getPool } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, data } = body

    if (!data?.id) return NextResponse.json({ received: true })

    const db = getPool()

    if (type === "payment") {
      const payment = await getPaymentStatus(data.id)
      if (!payment) return NextResponse.json({ received: true })

      let externalRef: any = {}
      try { externalRef = payment.external_reference ? JSON.parse(payment.external_reference) : {} } catch {}
      const userId = externalRef.userId
      const planType = externalRef.planType
      const billingCycle = externalRef.billingCycle

      if (payment.status === "approved" && userId && planType) {
        const planEnd = new Date()
        if (billingCycle === "yearly") {
          planEnd.setFullYear(planEnd.getFullYear() + 1)
        } else {
          planEnd.setMonth(planEnd.getMonth() + 1)
        }

        await db.query(
          `UPDATE profiles SET subscription = $1, subscription_status = 'active',
           subscription_ends_at = $2, updated_at = now() WHERE id = $3`,
          [planType, planEnd.toISOString(), userId]
        )
      }
    }

    if (type === "preapproval" || type === "subscription_preapproval") {
      const subscription = await getSubscriptionStatus(data.id)
      if (!subscription) return NextResponse.json({ received: true })

      let externalRef: any = {}
      try { externalRef = subscription.external_reference ? JSON.parse(subscription.external_reference) : {} } catch {}
      const userId = externalRef.userId
      const planType = externalRef.planType

      if (userId && planType) {
        let subscriptionStatus = "inactive"
        if (subscription.status === "authorized") subscriptionStatus = "active"
        else if (subscription.status === "paused") subscriptionStatus = "paused"
        else if (subscription.status === "cancelled") subscriptionStatus = "cancelled"

        await db.query(
          `UPDATE profiles SET subscription = $1, subscription_status = $2, updated_at = now() WHERE id = $3`,
          [subscriptionStatus === "active" ? planType : "free", subscriptionStatus, userId]
        )
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ status: "ok" })
}
