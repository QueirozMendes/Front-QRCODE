/** Pure policy shared by the webhook and the independently retried fiscal worker. */
export function isFiscalPaymentPaid(payment: any): boolean {
  if (!payment || payment.deleted || !Number.isFinite(payment.value) || payment.value <= 0) return false
  if (payment.refunds?.length || Number(payment.refundedValue || 0) > 0) return false
  if (!["BOLETO", "CREDIT_CARD", "PIX"].includes(payment.billingType)) return false
  // CONFIRMED is captured/paid for cards and boletos; AUTHORIZED is insufficient.
  // Pix CONFIRMED can represent a precautionary hold: wait for RECEIVED.
  return payment.status === "RECEIVED" ||
    (payment.status === "CONFIRMED" && payment.billingType !== "PIX")
}

export function fiscalReference(paymentId: string, environment: string): string {
  return `qrflow:nfse:${environment}:${paymentId}`
}

export function assertInvoiceMatches(invoice: any, payment: any): void {
  if (!invoice?.id || invoice.payment !== payment.id || invoice.customer !== payment.customer ||
      Math.round(Number(invoice.value) * 100) !== Math.round(payment.value * 100)) {
    throw new Error("invoice_mismatch")
  }
}

export function fiscalTemplate(raw: string | undefined): Record<string, any> {
  const config = JSON.parse(raw || "null")
  if (!config || typeof config.serviceDescription !== "string" || !config.serviceDescription.trim() ||
      typeof config.observations !== "string" || typeof config.municipalServiceName !== "string" ||
      !(config.municipalServiceId || config.municipalServiceCode) ||
      !config.taxes || typeof config.taxes !== "object" || Array.isArray(config.taxes) ||
      !Number.isFinite(config.deductions) || config.deductions < 0) {
    throw new Error("fiscal_configuration_required")
  }
  // Never allow configuration to inject another payment/customer, amount or date.
  return Object.fromEntries(["serviceDescription", "observations", "municipalServiceId",
    "municipalServiceCode", "municipalServiceName", "taxes", "deductions"]
    .filter(key => config[key] !== undefined).map(key => [key, config[key]]))
}

export function fiscalPdfUrl(raw: string, environment: string): string {
  const url = new URL(raw)
  // Explicit allowlist, including sandbox hosts. No redirects are followed by downloader.
  const allowed = environment === "sandbox"
    ? ["sandbox.asaas.com", "api-sandbox.asaas.com"] : ["www.asaas.com", "asaas.com", "api.asaas.com"]
  if (url.protocol !== "https:" || url.username || url.password || url.port || !allowed.includes(url.hostname)) {
    throw new Error("untrusted_invoice_pdf_url")
  }
  return url.href
}
