import { assertInvoiceMatches, fiscalReference, isFiscalPaymentPaid } from "./asaas-fiscal-core"

export interface FiscalJob {
  environment: string; payment_id: string; user_id: string; state: string
  invoice_id?: string | null; invoice_status?: string | null
}
export interface FiscalDependencies {
  save(patch: Record<string, any>): Promise<void>
  getPayment(id: string): Promise<any>
  validateCustomer(payment: any, userId: string): Promise<void>
  listInvoices(paymentId: string): Promise<any[]>
  getInvoice(id: string): Promise<any>
  createInvoice(payment: any, reference: string): Promise<any>
  sendInvoice(invoice: any, userId: string): Promise<void>
}

/** Called under a per-payment PostgreSQL session lock. Every transition is durable. */
export async function runFiscalJob(job: FiscalJob, deps: FiscalDependencies): Promise<void> {
  if (job.state === "sent" || job.state === "needs_review") return
  const save = async (patch: Record<string, any>) => {
    await deps.save(patch)
    Object.assign(job, patch)
  }
  const review = async (reason: string) => save({ state: "needs_review", last_error: reason })
  const payment = await deps.getPayment(job.payment_id)
  if (payment?.id !== job.payment_id) return review("payment_mismatch")
  if (!isFiscalPaymentPaid(payment)) return review("payment_not_paid_or_reversed")
  await deps.validateCustomer(payment, job.user_id)

  let invoice: any
  if (job.invoice_id) {
    invoice = await deps.getInvoice(job.invoice_id)
  } else {
    // Also finds notes issued manually or by Asaas subscription invoice settings.
    const invoices = await deps.listInvoices(job.payment_id)
    if (invoices.length > 1) return review("multiple_invoices_for_payment")
    invoice = invoices[0]
    if (!invoice) {
      // A crashed/ambiguous POST must NEVER lead to a second POST, even after an empty GET.
      if (job.state === "creating") return review("creation_uncertain_no_invoice_found")
      if (job.state !== "pending") return review("missing_invoice")
      await save({ state: "creating" })
      try {
        invoice = await deps.createInvoice(payment, fiscalReference(job.payment_id, job.environment))
      } catch {
        // Keep 'creating'. Next attempt reconciles the provider before doing anything else.
        await save({ last_error: "creation_uncertain_reconcile_required" })
        throw new Error("creation_uncertain_reconcile_required")
      }
    }
  }
  try { assertInvoiceMatches(invoice, payment) } catch { return review("invoice_mismatch") }
  if (job.invoice_id && invoice.id !== job.invoice_id) return review("invoice_id_mismatch")
  await save({ invoice_id: invoice.id, invoice_status: invoice.status,
    invoice_number: invoice.number == null ? null : String(invoice.number) })
  if (["ERROR", "CANCELED", "PROCESSING_CANCELLATION", "CANCELLATION_DENIED"].includes(invoice.status)) {
    return review(`invoice_${invoice.status.toLowerCase()}`)
  }
  if (invoice.status !== "AUTHORIZED") {
    await save({ state: "awaiting", last_error: null })
    return
  }
  // Only the municipality-authorized NFS-e is eligible for delivery.
  await save({ state: "email_pending", last_error: null })
  await deps.sendInvoice(invoice, job.user_id)
  await save({ state: "sent", email_sent_at: new Date().toISOString(), last_error: null })
}
