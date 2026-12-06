const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("falha do contrato não reativa plano pago e conserva dedupe", () => {
 const source = fs.readFileSync("app/api/asaas/webhook/route.ts", "utf8")
 assert.match(source, /let activated = false/)
 assert.match(source, /activated = true/)
 assert.match(source, /if \(!activated\) await releaseClaim\(claimType, paymentId\)/)
 assert.match(source, /contractPending: true/)
 assert.doesNotMatch(source, /Contract email failed, retry/)
})
