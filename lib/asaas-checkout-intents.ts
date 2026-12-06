import { randomUUID } from "node:crypto"
import type { Pool } from "pg"

export interface CheckoutSelection {
 userId: string
 planType: "start" | "avancado" | "master_hub"
 billingCycle: "monthly" | "yearly"
 method: "pix" | "boleto" | "cartao"
}

export async function beginCheckoutIntent(db: Pool, selection: CheckoutSelection) {
 const id = randomUUID()
 const result = await db.query(
   `INSERT INTO asaas_checkout_intents
      (id, user_id, plan_type, billing_cycle, method, status)
      VALUES ($1,$2,$3,$4,$5,'creating')
      ON CONFLICT (user_id) WHERE status IN ('creating','ready','needs_reconciliation')
      DO NOTHING RETURNING id`,
   [id, selection.userId, selection.planType, selection.billingCycle, selection.method],
 )
 if (!result.rowCount) return { created: false as const }
 return { created: true as const, id }
}

export async function markCheckoutReady(db: Pool, intentId: string, providerId: string, invoiceUrl: string) {
 await db.query(
   `UPDATE asaas_checkout_intents SET status='ready', provider_id=$2,
     invoice_url=$3, updated_at=now() WHERE id=$1 AND status='creating'`,
   [intentId, providerId, invoiceUrl],
 )
}

export async function markCheckoutNeedsReconciliation(db: Pool, intentId: string) {
 await db.query(
   `UPDATE asaas_checkout_intents SET status='needs_reconciliation',
     updated_at=now() WHERE id=$1 AND status='creating'`,
   [intentId],
 )
}
