import type { Pool } from "pg"
import { getAsaasPayment, asaasRequest } from "./asaas"
import { sendEmail } from "./gmail"
import { fiscalPdfUrl, fiscalTemplate, isFiscalPaymentPaid } from "./asaas-fiscal-core"
import { runFiscalJob } from "./asaas-fiscal-workflow"

export function fiscalEnvironment(): string {
  const env = process.env.ASAAS_ENVIRONMENT
  if (env !== "sandbox" && env !== "production") throw new Error("invalid_asaas_environment")
  return env
}
export function fiscalEnabled(): boolean { return process.env.ASAAS_FISCAL_ENABLED === "true" }

export async function queueAsaasFiscal(db: Pool, payment: any, userId: string) {
  if (!fiscalEnabled() || !isFiscalPaymentPaid(payment)) return
  await db.query(`INSERT INTO asaas_fiscal_jobs(environment,payment_id,user_id)
    VALUES ($1,$2,$3) ON CONFLICT (environment,payment_id) DO NOTHING`,
    [fiscalEnvironment(), payment.id, userId])
}

export async function wakeAsaasInvoice(db: Pool, invoiceId: string) {
  if (!fiscalEnabled()) return
  // The caller authenticated the webhook. Fetch the note; never trust its embedded payment.
  const invoice = await asaasRequest(`/invoices/${encodeURIComponent(invoiceId)}`)
  if (invoice.id !== invoiceId || !invoice.payment) throw new Error("invalid_invoice")
  await db.query(`UPDATE asaas_fiscal_jobs SET next_attempt_at=now()
    WHERE environment=$1 AND payment_id=$2 AND state NOT IN ('sent','needs_review')`,
    [fiscalEnvironment(), invoice.payment])
}

async function invoicePdf(raw: string, environment: string): Promise<Buffer> {
  const response = await fetch(fiscalPdfUrl(raw, environment), {
    redirect: "error", signal: AbortSignal.timeout(30000),
  })
  if (!response.ok || !response.body) throw new Error("invoice_pdf_unavailable")
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.length
      if (length > 10 * 1024 * 1024) throw new Error("invoice_pdf_too_large")
      chunks.push(value)
    }
  } finally { await reader.cancel() }
  const pdf = Buffer.concat(chunks)
  if (pdf.subarray(0, 5).toString() !== "%PDF-") throw new Error("invalid_invoice_pdf")
  return pdf
}

/** Bounded batch. A session lock prevents webhook/manual/cron worker races across instances. */
export async function processAsaasFiscal(db: Pool, paymentId?: string) {
  if (!fiscalEnabled()) throw new Error("fiscal_disabled")
  const environment = fiscalEnvironment()
  // Validate configuration before any irreversible request (no invented tax defaults).
  const template = fiscalTemplate(process.env.ASAAS_FISCAL_TEMPLATE_JSON)
  const due = await db.query(`SELECT payment_id FROM asaas_fiscal_jobs
    WHERE environment=$1 AND state NOT IN ('sent','needs_review')
      AND next_attempt_at<=now() AND ($2::text IS NULL OR payment_id=$2)
    ORDER BY next_attempt_at LIMIT 10`, [environment, paymentId || null])
  let processed = 0
  for (const candidate of due.rows) {
    const client = await db.connect()
    const key = `qrflow:fiscal:${environment}:${candidate.payment_id}`
    let locked = false
    try {
      locked = (await client.query(`SELECT pg_try_advisory_lock(hashtextextended($1,0)) AS locked`, [key])).rows[0].locked
      if (!locked) continue
      const job = (await client.query(`SELECT * FROM asaas_fiscal_jobs WHERE environment=$1 AND payment_id=$2`,
        [environment, candidate.payment_id])).rows[0]
      const save = async (patch: Record<string, any>) => {
        const allowed = ["state", "last_error", "invoice_id", "invoice_status", "invoice_number", "email_sent_at"]
        const entries = Object.entries(patch).filter(([k]) => allowed.includes(k))
        await client.query(`UPDATE asaas_fiscal_jobs SET ${entries.map(([k], i) => `${k}=$${i + 3}`).join(",")},
          updated_at=now() WHERE environment=$1 AND payment_id=$2`,
          [environment, job.payment_id, ...entries.map(([, v]) => v)])
      }
      await client.query(`UPDATE asaas_fiscal_jobs SET attempts=attempts+1,
        next_attempt_at=now()+interval '5 minutes' WHERE environment=$1 AND payment_id=$2`,
        [environment, job.payment_id])
      await runFiscalJob(job, {
        save,
        getPayment: getAsaasPayment,
        validateCustomer: async (payment, userId) => {
          const profile = (await client.query(`SELECT cpf FROM profiles WHERE id=$1`, [userId])).rows[0]
          const customer = await asaasRequest(`/customers/${encodeURIComponent(payment.customer)}`)
          let ref: any
          try { ref = JSON.parse(payment.externalReference) } catch { throw new Error("invalid_payment_reference") }
          const cpf = String(profile?.cpf || "").replace(/\D/g, "")
          if (ref?.userId !== userId || !["start","avancado","master_hub"].includes(ref?.planType) ||
              !["monthly","yearly"].includes(ref?.billingCycle) || ![11,14].includes(cpf.length) ||
              customer.id !== payment.customer || cpf !== String(customer.cpfCnpj || "").replace(/\D/g, "")) {
            throw new Error("customer_reconciliation_required")
          }
        },
        listInvoices: async id => {
          const result = await asaasRequest(`/invoices?payment=${encodeURIComponent(id)}&limit=100`)
          if (!Array.isArray(result.data) || result.hasMore) throw new Error("invalid_invoice_list")
          return result.data
        },
        getInvoice: id => asaasRequest(`/invoices/${encodeURIComponent(id)}`),
        createInvoice: (payment, externalReference) => asaasRequest("/invoices", {
          method: "POST", body: { ...template, payment: payment.id, value: payment.value,
            externalReference, updatePayment: false,
            effectiveDate: new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo",
              year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()) },
        }),
        sendInvoice: async (invoice, userId) => {
          const profile = (await client.query(`SELECT email FROM profiles WHERE id=$1`, [userId])).rows[0]
          if (!profile?.email || !invoice.pdfUrl) throw new Error("invoice_delivery_data_missing")
          const pdf = await invoicePdf(invoice.pdfUrl, environment)
          const info = await sendEmail({ to: profile.email, subject: "Sua NFS-e QR Flow",
            html: "<p>Olá! Sua nota fiscal de serviço eletrônica autorizada segue em anexo.</p>",
            text: "Sua nota fiscal de serviço eletrônica autorizada segue em anexo.",
            attachments: [{ filename: "nota-fiscal-qrflow.pdf", content: pdf, contentType: "application/pdf" }],
          })
          if (!info.accepted?.length || info.rejected?.length) throw new Error("invoice_email_rejected")
        },
      })
      processed++
    } catch {
      // Store a bounded operational code, never provider bodies, tax IDs or credentials.
      if (locked) await client.query(`UPDATE asaas_fiscal_jobs SET last_error=COALESCE(last_error,'fiscal_attempt_failed'),
        updated_at=now() WHERE environment=$1 AND payment_id=$2`, [environment, candidate.payment_id])
    } finally {
      if (locked) {
        try { await client.query(`SELECT pg_advisory_unlock(hashtextextended($1,0))`, [key]) }
        catch { client.release(true); continue }
      }
      client.release()
    }
  }
  return { processed }
}
