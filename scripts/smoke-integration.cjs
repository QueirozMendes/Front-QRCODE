// Runs only a local build, without database or provider credentials.
const { spawn } = require('node:child_process')
const assert = require('node:assert/strict')
const env = { ...process.env }
for (const key of Object.keys(env)) {
  if (/DATABASE|CLERK|ASAAS|MERCADOPAGO|ZOHO|GMAIL|SENDGRID|SUPABASE|JWT_SECRET|SESSION_SECRET/.test(key)) delete env[key]
}
Object.assign(env, {
  NODE_ENV: 'production', QRFLOW_STAGING: '1', ASAAS_ENVIRONMENT: 'sandbox',
  ASAAS_CHECKOUT_INTENTS_ENABLED: 'false', ASAAS_CONTRACT_OUTBOX_ENABLED: 'false',
  NEXT_TELEMETRY_DISABLED: '1',
})
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '5081'], { env, stdio: ['ignore', 'pipe', 'pipe'] })
let output = ''
server.stdout.on('data', b => { output += b })
server.stderr.on('data', b => { output += b })
const base = 'http://127.0.0.1:5081'
async function main() {
  let ready = false
  for (let i = 0; i < 90; i++) {
    try { if ((await fetch(base + '/api/health')).status === 200) { ready = true; break } } catch {}
    if (server.exitCode !== null) throw new Error('Local server exited: ' + output)
    await new Promise(r => setTimeout(r, 1000))
  }
  assert.ok(ready, 'Local server readiness')
  const checks = [
    ['GET', '/', 200], ['GET', '/login', 200], ['GET', '/cadastro', 200],
    ['GET', '/api/health', 200], ['GET', '/api/qrcodes/list', 401],
    ['GET', '/api/leads/list', 401], ['GET', '/api/dashboard/stats', 401],
    ['GET', '/api/dashboard/conversions', 401],
    ['GET', '/api/qrcodes/monitor-summary', 401],
    ['POST', '/api/asaas/create-payment', 503], ['POST', '/api/asaas/webhook', 503],
    // 500 means the route exists and fails closed without its secret, rather than a Next 404.
    ['GET', '/api/__clerk/v1/environment', 500],
  ]
  for (const [method, path, expected] of checks) {
    const res = await fetch(base + path, { method, redirect: 'manual' })
    assert.equal(res.status, expected, method + ' ' + path)
    if (path === '/') assert.match(await res.text(), /QR Flow/)
    console.log('PASS', method, path, res.status)
  }
  console.log('PASS: 12 HTTP checks; no database or external credentials configured')
}
main().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => server.kill())
