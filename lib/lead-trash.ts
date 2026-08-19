import { getPool } from "./db"

let ensured = false

/** Garante que a coluna de lixeira (soft delete) exista na tabela leads. */
export async function ensureDeletedAtColumn(): Promise<void> {
  if (ensured) return
  await getPool().query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP`)
  ensured = true
}
