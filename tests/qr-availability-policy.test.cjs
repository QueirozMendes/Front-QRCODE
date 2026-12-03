const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")

test("monitor faz HEAD com IP fixado e redirects validados", () => {
  const source = fs.readFileSync("lib/qr-availability.ts", "utf8")
  assert.match(source, /method: "HEAD"/)
  assert.match(source, /callback\(null, ip, 4\)/)
  assert.match(source, /validatePublicDestination\(new URL\(response.location, current\)\.toString\(\)\)/)
  assert.match(source, /MAX_REDIRECTS = 3/)
  assert.match(source, /TIMEOUT_MS = 3500/)
  assert.match(source, /isIP\(url.hostname\) !== 0/)
})
