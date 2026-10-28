const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("resumo autenticado só lê QR Codes do próprio usuário", () => {
  const code = fs.readFileSync("app/api/qrcodes/monitor-summary/route.ts", "utf8")
  assert.match(code, /getAuthUser\(request\)/)
  assert.match(code, /WHERE user_id = \$1/)
  assert.match(code, /\[user.id\]/)
  assert.match(code, /LIMIT 500/)
  assert.match(code, /checkedRemotely: false/)
  assert.match(code, /private, no-store/)
  assert.doesNotMatch(code, /\b(?:INSERT|UPDATE|DELETE|fetch)\s*\(/i)
})
