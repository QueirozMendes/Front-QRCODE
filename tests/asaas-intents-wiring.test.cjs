const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("reserva do checkout só é habilitada explicitamente no sandbox", () => {
 const source = fs.readFileSync("app/api/asaas/create-payment/route.ts","utf8")
 assert.match(source, /process.env.ASAAS_ENVIRONMENT === "sandbox"/)
 assert.match(source, /process.env.ASAAS_CHECKOUT_INTENTS_ENABLED === "true"/)
 assert.match(source, /beginCheckoutIntent\(db/)
 assert.match(source, /markCheckoutReady\(db/)
 assert.match(source, /markCheckoutNeedsReconciliation\(db/)
 assert.match(source, /status: 409/)
})
