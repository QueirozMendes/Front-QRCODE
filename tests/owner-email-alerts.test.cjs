const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { stripTypeScriptTypes } = require('node:module')
let serial = 0
async function load(path, mocks) {
  const key = `ownerAlertMocks${serial++}`
  globalThis[key] = mocks
  const source = stripTypeScriptTypes(readFileSync(path, 'utf8')).replace(
    /^import\s+\{([^}]+)\}\s+from\s+"([^"]+)"\s*$/gm,
    (full, names, spec) => spec.startsWith('node:') ? full :
      `const {${names}} = globalThis[${JSON.stringify(key)}][${JSON.stringify(spec)}];`)
  return import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
}
const owner = 'gabrielmqueiroz12@gmail.com'
const json = (body, init) => {
  const response = new Response(JSON.stringify(body), init)
  response.cookies = { set() {} }
  return response
}
const request = body => new Request('https://qrflow.com.br/api/test', {
  method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://qrflow.com.br' },
  body: JSON.stringify(body),
})

test('alerts are opt-in, target only the owner, escape HTML, bound previews and contain no credentials', async () => {
  const sent = []
  const alerts = await load('lib/owner-email-alerts.ts', { './gmail': {
    sendEmail: async data => { sent.push(data); return { accepted: [owner], rejected: [] } },
  } })
  delete process.env.OWNER_EMAIL_ALERTS_ENABLED
  assert.equal(await alerts.notifyOwnerOfNewUser({ name: 'Test', email: 'test@example.invalid', source: 'email' }), false)
  assert.equal(sent.length, 0)
  process.env.OWNER_EMAIL_ALERTS_ENABLED = 'true'
  assert.equal(await alerts.notifyOwnerOfSupportMessage({ senderEmail: 'client@example.invalid', message: '<img src=x onerror=alert(1)>' + 'x'.repeat(1000) }), true)
  assert.equal(await alerts.notifyOwnerOfNewUser({ name: '<b>Test</b>', email: 'test@example.invalid', source: 'google' }), true)
  assert.equal(sent.length, 2)
  for (const mail of sent) {
    assert.equal(mail.to, owner)
    assert.match(mail.text, /https:\/\/qrflow.com.br\/dashboard\/admin/)
    assert.doesNotMatch(mail.html, /<img|<b>/)
    assert.doesNotMatch(JSON.stringify(mail), /password|token|secret/i)
  }
  assert.ok(sent[0].text.length < 900)
  assert.match(sent[1].html, /&lt;b&gt;Test&lt;\/b&gt;/)
})

test('SMTP rejection and failure are contained after the account/message has been saved', async () => {
  process.env.OWNER_EMAIL_ALERTS_ENABLED = 'true'
  for (const sendEmail of [async () => { throw Error('SMTP offline') }, async () => ({ accepted: [], rejected: [owner] })]) {
    const alerts = await load('lib/owner-email-alerts.ts', { './gmail': { sendEmail } })
    assert.equal(await alerts.notifyOwnerOfNewUser({ name: 'Test', email: 'test@example.invalid', source: 'email' }), false)
  }
})

function signupMocks({ exists = false, failInsert = false, google = false } = {}) {
  const alerts = []
  const calls = []
  const profile = { id: 'existing', email: 'client@example.invalid', full_name: 'Test', role: 'user', subscription: 'trial' }
  const db = { query: async sql => {
    calls.push(sql)
    if (sql.includes('INSERT INTO profiles') && failInsert) throw Error('insert rejected')
    if (sql.includes('FROM profiles') && sql.includes('SELECT')) return { rows: exists ? [profile] : [] }
    return { rows: [] }
  } }
  return { alerts, calls, mocks: {
    'next/server': { NextResponse: { json } },
    '@/lib/db': { getPool: () => db },
    '@/lib/auth-server': { hashPassword: async () => 'test-hash', signJWT: () => 'test-session', COOKIE_NAME: 'qrflow_token', COOKIE_OPTIONS: {} },
    '@/lib/replit-db': { saveTrialSignup: async () => {}, saveWebsiteLead: async () => {} },
    '@/lib/notifications': { createNotification: async () => {} },
    '@/lib/gmail': { sendSignupWelcomeEmail: async () => {} },
    '@/lib/owner-email-alerts': { notifyOwnerOfNewUser: async data => { await new Promise(resolve => setImmediate(resolve)); alerts.push(data); return false } },
    '@clerk/backend': { verifyToken: async () => ({ sub: 'clerk_test' }), createClerkClient: () => ({ users: { getUser: async () => ({
      firstName: 'Test', lastName: 'User', primaryEmailAddressId: 'email_test',
      emailAddresses: [{ id: 'email_test', emailAddress: profile.email, verification: { status: 'verified' } }],
      externalAccounts: [{ provider: 'oauth_google', emailAddress: profile.email, verification: { status: 'verified' } }],
    }) } }) },
  } }
}

test('site signup alerts once only after a saved account; duplicate, invalid and failed signups do not alert', async () => {
  for (const scenario of [{ status: 200 }, { exists: true, status: 409 }, { failInsert: true, status: 500 }]) {
    const fixture = signupMocks(scenario)
    const route = await load('app/api/auth/signup/route.ts', fixture.mocks)
    const response = await route.POST(request({ name: 'Test Client', email: 'client@example.invalid', phone: '11999999999', password: 'test-password' }))
    assert.equal(response.status, scenario.status)
    assert.equal(fixture.alerts.length, scenario.status === 200 ? 1 : 0)
    if (fixture.alerts.length) assert.deepEqual(fixture.alerts[0], { name: 'Test Client', email: 'client@example.invalid', source: 'email' })
  }
  const fixture = signupMocks()
  const route = await load('app/api/auth/signup/route.ts', fixture.mocks)
  assert.equal((await route.POST(request({}))).status, 400)
  assert.equal(fixture.alerts.length, 0)
})

test('Google only alerts for a new account, not an existing user logging in', async () => {
  process.env.CLERK_SECRET_KEY = 'test-only-not-a-provider-key'
  for (const exists of [true, false]) {
    const fixture = signupMocks({ exists })
    const route = await load('app/api/auth/google/route.ts', fixture.mocks)
    const req = request({}); req.headers.set('authorization', 'Bearer test-only-session')
    assert.equal((await route.POST(req)).status, 200)
    assert.equal(fixture.alerts.length, exists ? 0 : 1)
    if (!exists) assert.equal(fixture.alerts[0].source, 'google')
  }
})

test('support alerts for a saved customer message, excludes CEO replies and unauthorized/failed writes', async () => {
  for (const scenario of [{ role: 'user', owner: true, status: 200, count: 1 },
    { role: 'master', owner: true, status: 200, count: 0 },
    { role: 'user', owner: false, status: 403, count: 0 },
    { role: 'user', owner: true, fail: true, status: 500, count: 0 }]) {
    const alerts = []
    let inserted = false
    const db = { query: async sql => {
      if (sql.includes('SELECT * FROM support_tickets')) return { rows: [{ id: 'ticket_1', user_id: scenario.owner ? 'user_1' : 'other' }] }
      if (sql.includes('INSERT INTO support_messages')) { if (scenario.fail) throw Error('insert failed'); inserted = true; return { rows: [{ id: 'message_1' }] } }
      return { rows: [] }
    } }
    const route = await load('app/api/support/messages/route.ts', {
      'next/server': { NextResponse: { json } },
      '@/lib/db': { getPool: () => db, getAuthUser: async () => ({ id: 'user_1', email: 'client@example.invalid', role: scenario.role }) },
      '@/lib/notifications': { createNotification: async () => {} },
      '@/lib/owner-email-alerts': { notifyOwnerOfSupportMessage: async data => { assert.ok(inserted); alerts.push(data); return false } },
    })
    assert.equal((await route.POST(request({ ticket_id: 'ticket_1', message: 'Hello' }))).status, scenario.status)
    assert.equal(alerts.length, scenario.count)
  }
})

test('admin-created accounts alert without including temporary passwords', async () => {
  const alerts = []
  const route = await load('app/api/admin/create-user/route.ts', {
    'next/server': { NextResponse: { json } },
    '@/lib/db': { getAuthUser: async () => ({ id: 'master_1' }), getPool: () => ({ query: async sql => {
      if (sql.includes('SELECT role')) return { rows: [{ role: 'master' }] }
      if (sql.includes('gen_random_uuid')) return { rows: [{ id: 'new_1' }] }
      return { rows: [] }
    } }) },
    '@/lib/auth-server': { hashPassword: async () => 'hash' },
    '@/lib/gmail': { sendWelcomeEmail: async () => {} },
    '@/lib/owner-email-alerts': { notifyOwnerOfNewUser: async data => { alerts.push(data); return true } },
  })
  assert.equal((await route.POST(request({ full_name: 'Test Client', email: 'client@example.invalid' }))).status, 200)
  assert.deepEqual(alerts, [{ name: 'Test Client', email: 'client@example.invalid', source: 'admin' }])
})
