const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ts = require('typescript')
const jwt = require('jsonwebtoken')

const filename = path.resolve('lib/auth-server.ts')
const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText
const authModule = new Module(filename, module)
authModule.filename = filename
authModule.paths = Module._nodeModulePaths(path.dirname(filename))
authModule._compile(compiled, filename)
const { signJWT, verifyJWT } = authModule.exports

test('JWT fails closed without secrets and preserves configured session verification', () => {
  const previous = { JWT_SECRET: process.env.JWT_SECRET, SESSION_SECRET: process.env.SESSION_SECRET }
  const user = { userId: 'synthetic-user', email: 'demo@example.invalid', role: 'user' }
  try {
    delete process.env.JWT_SECRET
    delete process.env.SESSION_SECRET
    const forged = jwt.sign({ ...user, role: 'master' }, 'qrflow-secret-fallback')
    assert.equal(verifyJWT(forged), null)
    assert.throws(() => signJWT(user), /não configurado/)
    process.env.SESSION_SECRET = 'synthetic-session-secret-for-tests-only'
    const existing = jwt.sign(user, process.env.SESSION_SECRET, { expiresIn: '1h' })
    assert.equal(verifyJWT(existing).userId, user.userId)
    assert.equal(verifyJWT(signJWT(user)).email, user.email)
    assert.equal(verifyJWT(forged), null)
    const wrongAlgorithm = jwt.sign(user, process.env.SESSION_SECRET, { algorithm: 'HS384' })
    assert.equal(verifyJWT(wrongAlgorithm), null)
    process.env.JWT_SECRET = 'synthetic-primary-secret-for-tests-only'
    assert.equal(verifyJWT(existing), null)
    assert.equal(verifyJWT(signJWT(user)).userId, user.userId)
    assert.equal(verifyJWT(jwt.sign(user, process.env.JWT_SECRET, { expiresIn: -1 })), null)
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
})
