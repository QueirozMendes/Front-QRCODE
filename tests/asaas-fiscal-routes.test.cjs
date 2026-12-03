const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { stripTypeScriptTypes } = require('node:module')
let serial = 0
async function loadRoute(path, mocks) {
  const key = `fiscalRouteMocks${serial++}`
  globalThis[key] = mocks
  const source = stripTypeScriptTypes(readFileSync(path, 'utf8')).replace(
    /^import\s+\{([^}]+)\}\s+from\s+"([^"]+)"\s*$/gm,
    (full, names, spec) => spec.startsWith('node:') || spec === 'crypto' ? full :
      `const {${names}} = globalThis[${JSON.stringify(key)}][${JSON.stringify(spec)}];`)
  return import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
}
const response = { json: (body, init) => new Response(JSON.stringify(body), init) }
const paid = { id: 'pay_test', status: 'CONFIRMED', billingType: 'CREDIT_CARD', value: 79,
  externalReference: JSON.stringify({ userId: 'user_1', planType: 'avancado', billingCycle: 'monthly' }) }
function fixture() {
  const calls = { api: 0, queue: 0, activate: 0, claim: 0, wake: 0 }
  let claimed = false
  const mocks = {
    'next/server': { NextResponse: response },
    '@/lib/db': { getPool: () => ({ query: async () => ({ rows: [] }) }) },
    '@/lib/mercadopago-events': { claimEventOnceStrict: async () => { calls.claim++; if (claimed) return false; claimed = true; return true } },
    '@/lib/subscription-activation': { activatePlan: async () => { calls.activate++ },
      cancelIfEntitledBy: async () => true, sendContractIfNeeded: async () => true },
    '@/lib/asaas': { getAsaasPayment: async () => { calls.api++; return { ...paid } } },
    '@/lib/asaas-contract-outbox': { queueAsaasContract: async () => {} },
    '@/lib/asaas-fiscal': { queueAsaasFiscal: async () => { calls.queue++ },
      wakeAsaasInvoice: async () => { calls.wake++ } },
  }
  const request = (body = { event: 'PAYMENT_CONFIRMED', payment: { id: paid.id, status: 'RECEIVED' } }, token = 'secret') =>
    new Request('https://qrflow.test/api/asaas/webhook', { method: 'POST', headers: token ? { 'asaas-access-token': token } : {}, body: JSON.stringify(body) })
  return { mocks, calls, request }
}
test('webhook authenticates before API, ignores spoofed paid status, deduplicates entitlements', async () => {
  process.env.ASAAS_WEBHOOK_TOKEN = 'secret'
  const f = fixture(); const route = await loadRoute('app/api/asaas/webhook/route.ts', f.mocks)
  assert.equal((await route.POST(f.request(undefined, 'wrong'))).status, 401); assert.equal(f.calls.api, 0)
  delete process.env.ASAAS_WEBHOOK_TOKEN
  assert.equal((await route.POST(f.request())).status, 503)
  process.env.ASAAS_WEBHOOK_TOKEN = 'secret'
  f.mocks['@/lib/asaas'].getAsaasPayment = async () => ({ ...paid, status: 'PENDING' })
  // Imported bindings are fixed; use a fresh route with the changed dependency.
  const unpaidRoute = await loadRoute('app/api/asaas/webhook/route.ts', f.mocks)
  assert.equal((await unpaidRoute.POST(f.request())).status, 200); assert.equal(f.calls.queue, 0)
  assert.equal((await route.POST(f.request())).status, 200)
  assert.equal((await route.POST(f.request())).status, 200)
  assert.equal(f.calls.activate, 1); assert.equal(f.calls.queue, 2)
})
test('queue outage returns 500 before activation claim; retries remain possible', async () => {
  process.env.ASAAS_WEBHOOK_TOKEN = 'secret'
  const f = fixture(); f.mocks['@/lib/asaas-fiscal'].queueAsaasFiscal = async () => { throw Error('db unavailable') }
  const route = await loadRoute('app/api/asaas/webhook/route.ts', f.mocks)
  assert.equal((await route.POST(f.request())).status, 500)
  assert.equal(f.calls.claim, 0); assert.equal(f.calls.activate, 0)
})
test('invoice events trigger verified reconciliation independently from entitlement claim', async () => {
  process.env.ASAAS_WEBHOOK_TOKEN = 'secret'
  const f = fixture(); const route = await loadRoute('app/api/asaas/webhook/route.ts', f.mocks)
  const result = await route.POST(f.request({ event: 'INVOICE_AUTHORIZED', invoice: { id: 'inv_1', payment: 'spoofed' } }))
  assert.equal(result.status, 200); assert.equal(f.calls.wake, 1); assert.equal(f.calls.claim, 0)
})
test('fiscal admin requires database master role; worker requires independent secret', async () => {
  const mocks = { 'next/server': { NextResponse: response },
    '@/lib/db': { getAuthUser: async () => ({ id: 'user_1', role: 'master' }),
      getPool: () => ({ query: async () => ({ rows: [{ role: 'user' }] }) }) },
    '@/lib/asaas-fiscal': { fiscalEnabled: () => true, fiscalEnvironment: () => 'sandbox', processAsaasFiscal: async () => { throw Error('must not execute') } } }
  const admin = await loadRoute('app/api/admin/fiscal/route.ts', mocks)
  const request = new Request('https://qrflow.test/api/admin/fiscal')
  assert.equal((await admin.GET(request)).status, 403)
  assert.equal((await admin.POST(request)).status, 403)
  const worker = await loadRoute('app/api/internal/asaas-fiscal/route.ts', mocks)
  delete process.env.ASAAS_FISCAL_WORKER_TOKEN
  assert.equal((await worker.POST(request)).status, 503)
  process.env.ASAAS_FISCAL_WORKER_TOKEN = 'independent-secret'
  assert.equal((await worker.POST(request)).status, 401)
})

test('disabled fiscal release needs no fiscal table and makes no provider or email calls', async () => {
  const previous = process.env.ASAAS_FISCAL_ENABLED
  process.env.ASAAS_FISCAL_ENABLED = 'false'
  const forbidden = async () => { assert.fail('disabled fiscal automation must not perform I/O') }
  try {
    const fiscal = await loadRoute('lib/asaas-fiscal.ts', {
      './asaas': { getAsaasPayment: forbidden, asaasRequest: forbidden },
      './gmail': { sendEmail: forbidden },
      './asaas-fiscal-core': { fiscalPdfUrl: forbidden, fiscalTemplate: forbidden, isFiscalPaymentPaid: forbidden },
      './asaas-fiscal-workflow': { runFiscalJob: forbidden },
    })
    const db = { query: forbidden, connect: forbidden }
    await fiscal.queueAsaasFiscal(db, paid, 'user_1')
    await fiscal.wakeAsaasInvoice(db, 'inv_1')
    await assert.rejects(fiscal.processAsaasFiscal(db), /fiscal_disabled/)
    const admin = await loadRoute('app/api/admin/fiscal/route.ts', {
      'next/server': { NextResponse: response },
      '@/lib/db': { getAuthUser: async () => ({ id: 'master_1' }),
        getPool: () => ({ query: async sql => {
          assert.match(sql, /^SELECT role FROM profiles/)
          return { rows: [{ role: 'master' }] }
        } }) },
      '@/lib/asaas-fiscal': fiscal,
    })
    const request = new Request('https://qrflow.test/api/admin/fiscal')
    const status = await admin.GET(request)
    assert.equal(status.status, 200)
    assert.deepEqual(await status.json(), { enabled: false, jobs: [] })
    assert.equal((await admin.POST(request)).status, 503)
  } finally {
    if (previous === undefined) delete process.env.ASAAS_FISCAL_ENABLED
    else process.env.ASAAS_FISCAL_ENABLED = previous
  }
})
