const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("monitoramento só usa URL local, sem requisições externas", () => {
  const helper = fs.readFileSync("lib/qr-link-status.ts", "utf8")
  const page = fs.readFileSync("app/dashboard/links/LinksClientPage.tsx", "utf8")
  assert.match(helper, /classifyDestination/)
  assert.match(helper, /summarizeDestinations/)
  assert.doesNotMatch(helper, /fetch\(|axios|http\.request|https\.request|DATABASE_URL/)
  assert.match(page, /Monitoramento dos destinos/)
  assert.match(page, /Não verifica se o site está online/)
})
