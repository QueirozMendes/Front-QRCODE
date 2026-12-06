const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("filtros de diagnóstico usam classificação local e permitem mostrar todos", () => {
  const page = fs.readFileSync("app/dashboard/links/LinksClientPage.tsx", "utf8")
  assert.match(page, /statusFilter === "all"/)
  assert.match(page, /destinationStatus === statusFilter/)
  assert.match(page, /setStatusFilter\(value\)/)
  assert.match(page, /aria-pressed=\{statusFilter === value\}/)
  assert.match(page, /Nenhum link corresponde aos filtros/)
})
