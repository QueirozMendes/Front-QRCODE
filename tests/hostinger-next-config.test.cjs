const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
test("build da VPS gera servidor standalone e não depende do Replit", () => {
 const source = fs.readFileSync("next.config.mjs", "utf8")
 assert.match(source, /output: ['"]standalone['"]/) 
 assert.doesNotMatch(source, /REPLIT_DEV_DOMAIN/)
})
