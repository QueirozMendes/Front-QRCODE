import { PLAN_PRICES, PLAN_NAMES, type PlanType, type BillingCycle } from "@/lib/mercadopago"
import { sendSubscriptionContractEmail } from "@/lib/gmail"

let migrationDone = false

async function ensureContractColumn(db: any) {
  if (migrationDone) return
  try {
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS contract_sent_at TIMESTAMP`)
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS contract_number TEXT`)
    migrationDone = true
  } catch {
    migrationDone = true
  }
}

function generateContractNumber(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `QRF-${year}${month}${day}-${random}`
}

function formatDateBR(date: Date): string {
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })
}

/**
 * Activate a plan on the user's profile after an approved payment.
 * Same SQL used by the Mercado Pago webhook.
 */
let paymentColumnDone = false

async function ensureActivePaymentColumn(db: any) {
  if (paymentColumnDone) return
  try {
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS active_payment_ref TEXT`)
    paymentColumnDone = true
  } catch {
    paymentColumnDone = true
  }
}

export async function activatePlan(
  db: any,
  userId: string,
  planType: PlanType,
  billingCycle: BillingCycle,
  paymentRef?: string
) {
  const planEnd = new Date()
  if (billingCycle === "yearly") {
    planEnd.setFullYear(planEnd.getFullYear() + 1)
  } else {
    planEnd.setMonth(planEnd.getMonth() + 1)
  }
  await ensureActivePaymentColumn(db)
  await db.query(
    `UPDATE profiles
       SET subscription = $1,
           subscription_status = 'active',
           subscription_ends_at = $2,
           active_payment_ref = COALESCE($4, active_payment_ref),
           updated_at = now()
     WHERE id = $3`,
    [planType, planEnd.toISOString(), userId, paymentRef || null]
  )
}

/**
 * Cancel a subscription ONLY if the reversed payment is the one that
 * currently entitles the profile. Prevents a refund of an old payment
 * from cancelling a newer/renewed subscription (possibly via another gateway).
 * Returns true if a row was updated.
 */
export async function cancelIfEntitledBy(db: any, userId: string, paymentRef: string): Promise<boolean> {
  await ensureActivePaymentColumn(db)
  const res = await db.query(
    `UPDATE profiles
       SET subscription_status = 'cancelled', updated_at = now()
     WHERE id = $1 AND active_payment_ref = $2`,
    [userId, paymentRef]
  )
  return (res.rowCount ?? 0) > 0
}

/**
 * Send the subscription contract email exactly once per profile.
 * Uses the same contract_sent_at claim as the Mercado Pago webhook,
 * so a user never receives two contracts regardless of gateway.
 */
/**
 * Returns true if the contract was sent (or already sent before);
 * false if a send attempt failed (claim released so a retry can resend).
 */
export async function sendContractIfNeeded(
  db: any,
  userId: string,
  planType: PlanType,
  billingCycle: BillingCycle,
  paymentId: string | null
): Promise<boolean> {
  try {
    await ensureContractColumn(db)

    const contractNumber = generateContractNumber()

    const claimRes = await db.query(
      `UPDATE profiles
         SET contract_sent_at = now(),
             contract_number = $1
       WHERE id = $2
         AND contract_sent_at IS NULL
       RETURNING id, email, full_name, phone, cpf, contract_number`,
      [contractNumber, userId]
    )

    if (claimRes.rowCount === 0) {
      console.log("[activation] Contract already sent or profile missing for user:", userId)
      return true
    }

    const profile = claimRes.rows[0]
    const planName = PLAN_NAMES[planType] || planType
    const price = PLAN_PRICES[planType]?.[billingCycle] ?? 0
    const startDate = new Date()
    const endDate = new Date()
    if (billingCycle === "yearly") {
      endDate.setFullYear(endDate.getFullYear() + 1)
    } else {
      endDate.setMonth(endDate.getMonth() + 1)
    }

    try {
      await sendSubscriptionContractEmail({
        to: profile.email,
        userName: profile.full_name || profile.email.split("@")[0],
        userEmail: profile.email,
        userPhone: profile.phone,
        userCpf: profile.cpf,
        planName,
        planType,
        billingCycle,
        price,
        contractNumber: profile.contract_number,
        startDate: formatDateBR(startDate),
        endDate: formatDateBR(endDate),
        paymentId,
      })
      console.log(`[activation] Contract sent to ${profile.email} (${profile.contract_number})`)
    } catch (sendErr: any) {
      console.error("[activation] Contract email failed, releasing claim:", sendErr?.message || sendErr)
      await db.query(
        `UPDATE profiles SET contract_sent_at = NULL, contract_number = NULL WHERE id = $1`,
        [userId]
      )
      throw sendErr
    }
    return true
  } catch (err: any) {
    console.error("[activation] Error sending contract email:", err?.message || err)
    return false
  }
}
