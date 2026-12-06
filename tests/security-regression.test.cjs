const fs = require("node:fs");
const assert = require("node:assert/strict");
const test = require("node:test");

const read = (path) => fs.readFileSync(path, "utf8");

test("rotas legadas de setup bloqueiam produção", () => {
  for (const path of ["app/api/setup-database/route.ts", "app/api/init-database/route.ts"]) {
    const source = read(path);
    assert.match(source, /NODE_ENV === "production"/);
    assert.match(source, /getAuthUser\(request\)/);
    assert.match(source, /SELECT role FROM profiles/);
  }
});

test("setup interno exige papel master do banco", () => {
  const source = read("app/api/setup-internal/route.ts");
  assert.match(source, /SELECT role FROM profiles/);
  assert.match(source, /roleResult\.rows\[0\]\?\.role !== "master"/);
});

test("consulta de usuários não cria registros nem altera tabelas", () => {
  const source = read("app/api/admin/users/route.ts");
  assert.doesNotMatch(source, /INSERT INTO|ALTER TABLE|sendTrialExtensionEmail/);
});

test("senhas temporárias usam aleatoriedade segura", () => {
  const source = read("app/api/admin/create-user/route.ts");
  assert.match(source, /import \{ randomInt \} from "node:crypto"/);
  assert.match(source, /randomInt\(chars\.length\)/);
  assert.doesNotMatch(source, /Math\.random\(/);
});

test("documentação não publica senha de exemplo previamente removida", () => {
  for (const path of ["CHECKLIST_COMPLETO.md", "INSTRUCOES_SETUP.md"]) {
    assert.doesNotMatch(read(path), /123Senha/);
  }
});
