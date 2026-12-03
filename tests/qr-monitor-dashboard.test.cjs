const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("painel consome API autenticada sem afirmar disponibilidade remota", () => {
  const page = fs.readFileSync("app/dashboard/links/LinksClientPage.tsx", "utf8")
  assert.match(page, /\/api\/qrcodes\/monitor-summary/)
  assert.match(page, /Authorization: \x60Bearer \$\{token\}\x60/)
  assert.match(page, /cache: "no-store"/)
  assert.match(page, /Histórico e verificações externas ainda não estão disponíveis/)
  assert.match(page, /Resultados limitados aos 500 QR Codes/)
})
