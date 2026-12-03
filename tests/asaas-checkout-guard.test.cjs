const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("checkout exige webhook configurado em produção e evita plano mensal já ativo", () => {
 const source=fs.readFileSync("app/api/asaas/create-payment/route.ts","utf8")
 assert.match(source,/process\.env\.NODE_ENV === "production" && !process\.env\.ASAAS_WEBHOOK_TOKEN/)
 assert.match(source,/profile\.subscription === planType/)
 assert.match(source,/profile\.subscription_status === "active"/)
 assert.match(source,/status: 409/)
 assert.doesNotMatch(source,/error: error\.message \|\|/)
})
