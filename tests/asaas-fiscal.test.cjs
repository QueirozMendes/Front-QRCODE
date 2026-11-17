const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { stripTypeScriptTypes } = require('node:module')
const dataUrl = code => 'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
const coreUrl = dataUrl(stripTypeScriptTypes(readFileSync('lib/asaas-fiscal-core.ts', 'utf8')))
const workflowUrl = dataUrl(stripTypeScriptTypes(readFileSync('lib/asaas-fiscal-workflow.ts', 'utf8')).replace('"./asaas-fiscal-core"', JSON.stringify(coreUrl)))
const modules = Promise.all([import(coreUrl), import(workflowUrl)])
const paid = { id: 'pay_1', customer: 'cus_1', value: 79, billingType: 'CREDIT_CARD', status: 'CONFIRMED' }
const note = { id: 'inv_1', payment: 'pay_1', customer: 'cus_1', value: 79, status: 'AUTHORIZED', number: '123', pdfUrl: 'https://www.asaas.com/nf.pdf' }
function fixture(state = 'pending') {
  const job = { payment_id: 'pay_1', user_id: 'user_1', environment: 'sandbox', state }
  const calls = { create: 0, send: 0, getPayment: 0 }
  let invoices = []
  const deps = {
    save: async patch => Object.assign(job, patch),
    getPayment: async () => { calls.getPayment++; return { ...paid } },
    validateCustomer: async () => {},
    listInvoices: async () => invoices,
    getInvoice: async () => ({ ...note }),
    createInvoice: async () => { calls.create++; invoices.push({ ...note }); return { ...note } },
    sendInvoice: async () => { calls.send++ },
  }
  return { job, deps, calls, setInvoices: value => { invoices = value } }
}

test('rejects unpaid, authorized only, risk, cash, refunded and unknown payment methods', async () => {
  const [{ isFiscalPaymentPaid }] = await modules
  for (const status of ['PENDING','AUTHORIZED','AWAITING_RISK_ANALYSIS','OVERDUE','REFUNDED','RECEIVED_IN_CASH']) {
    assert.equal(isFiscalPaymentPaid({ ...paid, status }), false, status)
  }
  assert.equal(isFiscalPaymentPaid({ ...paid, refunds: [{}] }), false)
  assert.equal(isFiscalPaymentPaid({ ...paid, deleted: true }), false)
  assert.equal(isFiscalPaymentPaid({ ...paid, value: 0 }), false)
  assert.equal(isFiscalPaymentPaid({ ...paid, billingType: 'UNDEFINED' }), false)
  assert.equal(isFiscalPaymentPaid({ ...paid, billingType: 'PIX' }), false)
})
for (const [method, status] of [['BOLETO','CONFIRMED'], ['CREDIT_CARD','CONFIRMED'], ['PIX','RECEIVED']]) {
  test(`${method}: creates and sends once across repeated confirmed/received deliveries`, async () => {
    const [, { runFiscalJob }] = await modules
    const f = fixture(); f.deps.getPayment = async () => ({ ...paid, billingType: method, status })
    await runFiscalJob(f.job, f.deps); await runFiscalJob(f.job, f.deps)
    assert.equal(f.job.state, 'sent'); assert.equal(f.calls.create, 1); assert.equal(f.calls.send, 1)
  })
}
test('email failure retries independently with the same invoice and rechecks payment', async () => {
  const [, { runFiscalJob }] = await modules
  const f = fixture(); f.deps.sendInvoice = async () => { f.calls.send++; if (f.calls.send === 1) throw Error('smtp') }
  await assert.rejects(runFiscalJob(f.job, f.deps), /smtp/)
  assert.equal(f.job.state, 'email_pending'); assert.equal(f.job.invoice_id, note.id)
  await runFiscalJob(f.job, f.deps)
  assert.equal(f.calls.create, 1); assert.equal(f.calls.send, 2); assert.equal(f.calls.getPayment, 2)
})
test('ambiguous create response reconciles an existing note without another POST', async () => {
  const [, { runFiscalJob }] = await modules
  const f = fixture(); f.deps.createInvoice = async () => { f.calls.create++; f.setInvoices([note]); throw Error('timeout') }
  await assert.rejects(runFiscalJob(f.job, f.deps))
  assert.equal(f.job.state, 'creating')
  await runFiscalJob(f.job, f.deps)
  assert.equal(f.calls.create, 1); assert.equal(f.job.state, 'sent')
})
test('ambiguous create without a located note stops for review instead of issuing again', async () => {
  const [, { runFiscalJob }] = await modules
  const f = fixture(); f.deps.createInvoice = async () => { f.calls.create++; throw Error('timeout') }
  await assert.rejects(runFiscalJob(f.job, f.deps)); await runFiscalJob(f.job, f.deps)
  assert.equal(f.calls.create, 1); assert.equal(f.job.state, 'needs_review'); assert.equal(f.calls.send, 0)
})
test('crash immediately after persisting creation intent cannot duplicate a note', async () => {
  const [, { runFiscalJob }] = await modules
  const f = fixture('creating'); await runFiscalJob(f.job, f.deps)
  assert.equal(f.calls.create, 0); assert.equal(f.job.state, 'needs_review')
})
test('manual/Asaas automatic existing invoice is adopted', async () => {
  const [, { runFiscalJob }] = await modules
  const f = fixture(); f.setInvoices([note]); await runFiscalJob(f.job, f.deps)
  assert.equal(f.calls.create, 0); assert.equal(f.calls.send, 1)
})
test('authorization pending never sends; invoice authorization resumes delivery', async () => {
  const [, { runFiscalJob }] = await modules
  const f = fixture(); f.setInvoices([{ ...note, status: 'SCHEDULED' }]); await runFiscalJob(f.job, f.deps)
  assert.equal(f.job.state, 'awaiting'); assert.equal(f.calls.send, 0)
  await runFiscalJob(f.job, f.deps); assert.equal(f.calls.send, 1); assert.equal(f.calls.create, 0)
})
test('duplicates, mismatch, rejected/canceled invoice go to review without create or send', async () => {
  const [, { runFiscalJob }] = await modules
  for (const invoices of [[note, note], [{ ...note, customer: 'cus_other' }], [{ ...note, payment: 'pay_other' }],
    [{ ...note, value: 1 }], [{ ...note, status: 'ERROR' }], [{ ...note, status: 'CANCELED' }]]) {
    const f = fixture(); f.setInvoices(invoices); await runFiscalJob(f.job, f.deps)
    assert.equal(f.job.state, 'needs_review'); assert.equal(f.calls.create, 0); assert.equal(f.calls.send, 0)
  }
})
test('refund after email failure suppresses subsequent delivery', async () => {
  const [, { runFiscalJob }] = await modules
  const f = fixture('email_pending'); f.job.invoice_id = note.id
  f.deps.getPayment = async () => ({ ...paid, status: 'REFUNDED' })
  await runFiscalJob(f.job, f.deps); assert.equal(f.calls.send, 0); assert.equal(f.job.state, 'needs_review')
})
test('customer reconciliation failure makes no invoice request', async () => {
  const [, { runFiscalJob }] = await modules
  const f = fixture(); f.deps.validateCustomer = async () => { throw Error('customer_mismatch') }
  await assert.rejects(runFiscalJob(f.job, f.deps)); assert.equal(f.calls.create, 0)
})
test('tax configuration is explicit and cannot override payment/amount; PDF URLs are constrained', async () => {
  const [{ fiscalTemplate, fiscalPdfUrl }] = await modules
  assert.throws(() => fiscalTemplate(undefined))
  const config = fiscalTemplate(JSON.stringify({ serviceDescription: 'SaaS', observations: '',
    municipalServiceName: 'Software', municipalServiceCode: 'configured-by-accountant', taxes: { iss: 2 },
    deductions: 0, payment: 'evil', value: 1 }))
  assert.equal(config.payment, undefined); assert.equal(config.value, undefined)
  for (const url of ['http://www.asaas.com/a', 'https://evil.com/a', 'https://www.asaas.com.evil.com/a',
    'https://user:pass@www.asaas.com/a', 'https://127.0.0.1/a']) assert.throws(() => fiscalPdfUrl(url, 'production'))
  assert.equal(fiscalPdfUrl(note.pdfUrl, 'production'), note.pdfUrl)
})
