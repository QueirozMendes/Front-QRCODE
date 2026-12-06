import type { Pool } from "pg"
import type { PlanType, BillingCycle } from "@/lib/mercadopago"

/**
 * Persists contract-delivery work without re-applying subscription entitlements.
 * Invoke only after the proposed outbox migration has been reviewed and applied.
 * Does NOT send email or change billing state.
 */
export async function queueAsaasContract(
  db: Pool,
  input: { paymentId: string; userId: string; planType: PlanType; billingCycle: BillingCycle },
): Promise<void> {
  await db.query(
    `INSERT INTO asaas_contract_outbox
      (payment_id, user_id, plan_type, billing_cycle, status)
     VALUES ($1, $2, $3, $4, 'pending')
     ON CONFLICT (payment_id) DO NOTHING`,
    [input.paymentId, input.userId, input.planType, input.billingCycle],
  )
}

/** Read-only summary for manual reconciliation in a protected admin workflow. */
export async function countPendingAsaasContracts(db: Pool): Promise<number> {
  const result = await db.query(
    `SELECT COUNT(*)::integer AS total FROM asaas_contract_outbox
     WHERE status IN ('pending', 'needs_review')`,
  )
  return Number(result.rows[0]?.total ?? 0)
}
