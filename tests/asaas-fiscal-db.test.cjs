const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { stripTypeScriptTypes } = require('node:module')
const url = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
test('PostgreSQL: durable dedupe, concurrent workers, authorization, SMTP retry, independent resend',
  { skip: !process.env.FISCAL_TEST_DATABASE_URL }, async () => {
  const { Pool } = require('pg')
  const schema = `fiscal_test_${Date.now()}`
  const admin = new Pool({ connectionString: process.env.FISCAL_TEST_DATABASE_URL })
  await admin.query(`CREATE SCHEMA ${schema}`)
  const db = new Pool({ connectionString: process.env.FISCAL_TEST_DATABASE_URL, options: `-c search_path=${schema}`, max: 8 })
  const savedFetch = global.fetch
  const previous = { ...process.env }
  try {
    await db.query(readFileSync('migrations/proposed_asaas_fiscal_jobs.sql', 'utf8'))
    await db.query(`CREATE TABLE profiles(id text PRIMARY KEY,cpf text,email text)`)
    await db.query(`INSERT INTO profiles VALUES ('user_1','12345678901','test@example.invalid')`)
    process.env.ASAAS_ENVIRONMENT = 'sandbox'; process.env.ASAAS_FISCAL_ENABLED = 'true'
    process.env.ASAAS_FISCAL_TEMPLATE_JSON = JSON.stringify({ serviceDescription: 'test only', observations: '',
      municipalServiceCode: 'TEST', municipalServiceName: 'Test', deductions: 0, taxes: { iss: 0 } })
    const coreUrl = url(stripTypeScriptTypes(readFileSync('lib/asaas-fiscal-core.ts', 'utf8')))
    const core = await import(coreUrl)
    const workflow = await import(url(stripTypeScriptTypes(readFileSync('lib/asaas-fiscal-workflow.ts', 'utf8'))
      .replace('"./asaas-fiscal-core"', JSON.stringify(coreUrl))))
    const payment = { id: 'pay_db', customer: 'cus_db', value: 79, billingType: 'BOLETO', status: 'CONFIRMED',
      externalReference: JSON.stringify({ userId: 'user_1', planType: 'avancado', billingCycle: 'monthly' }) }
    let invoice; let creates = 0; let sends = 0; let smtpFailure = true; let ambiguous = true
    global.fiscalDbMocks = {
      './asaas-fiscal-core': core, './asaas-fiscal-workflow': workflow,
      './asaas': { getAsaasPayment: async () => ({ ...payment }), asaasRequest: async (path, options) => {
        if (path.startsWith('/customers/')) return { id: payment.customer, cpfCnpj: '12345678901' }
        if (path.startsWith('/invoices?')) return { data: invoice ? [invoice] : [], hasMore: false }
        if (path === '/invoices' && options?.method === 'POST') {
          creates++; assert.equal(options.body.payment, payment.id); assert.equal(options.body.updatePayment, false)
          invoice = { id: 'inv_db', payment: payment.id, customer: payment.customer, value: 79, status: 'SCHEDULED' }
          await new Promise(resolve => setTimeout(resolve, 20))
          if (ambiguous) { ambiguous = false; throw Error('response lost after acceptance') }
          return invoice
        }
        if (path === '/invoices/inv_db') return invoice
        throw Error(`Unexpected provider call: ${path}`)
      } },
      './gmail': { sendEmail: async () => { sends++; if (smtpFailure) { smtpFailure = false; throw Error('SMTP failed') }
        return { accepted: ['test@example.invalid'], rejected: [] } } },
    }
    global.fetch = async () => new Response('%PDF-test', { headers: { 'content-type': 'application/pdf' } })
    const source = stripTypeScriptTypes(readFileSync('lib/asaas-fiscal.ts', 'utf8')).replace(
      /^import\s+\{([^}]+)\}\s+from\s+"([^"]+)"\s*$/gm,
      (_, names, spec) => `const {${names}} = global.fiscalDbMocks[${JSON.stringify(spec)}];`)
    const fiscal = await import(url(source))
    await Promise.all(Array.from({ length: 20 }, () => fiscal.queueAsaasFiscal(db, payment, 'user_1')))
    assert.equal((await db.query('SELECT count(*) FROM asaas_fiscal_jobs')).rows[0].count, '1')
    await Promise.all([fiscal.processAsaasFiscal(db), fiscal.processAsaasFiscal(db)])
    assert.equal(creates, 1); assert.equal(sends, 0)
    assert.equal((await db.query('SELECT state FROM asaas_fiscal_jobs')).rows[0].state, 'creating')
    const due = () => db.query(`UPDATE asaas_fiscal_jobs SET next_attempt_at=now()`)
    await due(); await fiscal.processAsaasFiscal(db)
    assert.equal(creates, 1); assert.equal((await db.query('SELECT state FROM asaas_fiscal_jobs')).rows[0].state, 'awaiting')
    invoice = { ...invoice, status: 'AUTHORIZED', number: '42', pdfUrl: 'https://sandbox.asaas.com/nf.pdf' }
    await due(); await fiscal.processAsaasFiscal(db)
    assert.equal((await db.query('SELECT state FROM asaas_fiscal_jobs')).rows[0].state, 'email_pending')
    await due(); await Promise.all([fiscal.processAsaasFiscal(db), fiscal.processAsaasFiscal(db)])
    assert.equal(creates, 1); assert.equal(sends, 2)
    assert.equal((await db.query('SELECT state FROM asaas_fiscal_jobs')).rows[0].state, 'sent')
    await fiscal.queueAsaasFiscal(db, payment, 'user_1'); await due(); await fiscal.processAsaasFiscal(db)
    assert.equal(sends, 2)
    await db.query(`UPDATE asaas_fiscal_jobs SET state='email_pending',next_attempt_at=now()`)
    await fiscal.processAsaasFiscal(db)
    assert.equal(sends, 3); assert.equal(creates, 1)
    // Environment isolation and unique invoice association are enforced by SQL.
    await assert.rejects(db.query(`INSERT INTO asaas_fiscal_jobs(environment,payment_id,user_id,invoice_id)
      VALUES ('sandbox','pay_other','user_1','inv_db')`), /unique/)
  } finally {
    global.fetch = savedFetch
    for (const key of ['ASAAS_ENVIRONMENT','ASAAS_FISCAL_ENABLED','ASAAS_FISCAL_TEMPLATE_JSON']) {
      if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key]
    }
    await db.end(); await admin.query(`DROP SCHEMA ${schema} CASCADE`); await admin.end()
  }
})
