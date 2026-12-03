const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("dashboard mostra insights com período explícito sem confundir scans com vendas", () => {
  const source = fs.readFileSync("app/dashboard/DashboardClientPage.tsx", "utf8")
  assert.match(source, /const last7Scans = scansByDay\.reduce/)
  assert.match(source, /const dailyAverage = scansByDay\.length/)
  assert.match(source, /Resumo dos últimos 7 dias/)
  assert.match(source, /Não representam vendas ou leads atribuídos/)
  assert.match(source, /Dia com mais scans/)
})
