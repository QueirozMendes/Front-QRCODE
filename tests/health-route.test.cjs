const { test } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("healthcheck não acessa banco, segredos ou serviços externos", () => {
  const source = fs.readFileSync("app/api/health/route.ts", "utf8")
  assert.match(source, /export function GET\(/)
  assert.match(source, /status:\s*"ok"/)
  assert.match(source, /Cache-Control/)
  assert.match(source, /no-store/)
  assert.doesNotMatch(source, /DATABASE_URL|process\.env|new Pool|fetch\(|console\.log/)
})
