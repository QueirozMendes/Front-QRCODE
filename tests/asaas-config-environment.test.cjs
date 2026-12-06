const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("diagnóstico Asaas falha fechado se ambiente não foi escolhido", () => {
 const s = fs.readFileSync("app/api/asaas/config-status/route.ts","utf8")
 assert.match(s,/not_configured/)
 assert.match(s,/\["sandbox", "production"\]\.includes/)
 assert.match(s,/readyForCheckout/)
 assert.doesNotMatch(s,/=== "sandbox" \? "sandbox" : "production"/)
})
