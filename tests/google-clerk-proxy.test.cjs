const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("proxy do Clerk aguarda params async no Next 15", () => {
  const source = fs.readFileSync("app/api/%5F%5Fclerk/[[...path]]/route.ts","utf8")
  assert.match(source, /params: Promise<\{ path\?: string\[\] \}>/)
  assert.match(source, /const \{ path = \[\] \} = await params/)
  assert.match(source, /path\.join\("\/"\)/)
})
test("callback mostra cadastro por e-mail quando o Clerk não está configurado", () => {
  const source = fs.readFileSync("app/sso-callback/page.tsx","utf8")
  assert.match(source, /!process\.env\.CLERK_PUBLISHABLE_KEY/)
  assert.match(source, /href="\/cadastro"/)
})
