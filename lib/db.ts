import { Pool } from "pg"
import { verifyJWT } from "./auth-server"
import { type NextRequest } from "next/server"

let pool: Pool | null = null

export function getPool(): Pool {
  if (!pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL not configured")
    }
    pool = new Pool({ connectionString: process.env.DATABASE_URL })
  }
  return pool
}

export async function getAuthUser(request: NextRequest): Promise<{ id: string; email: string; role: string; subscription?: string } | null> {
  const authHeader = request.headers.get("Authorization") || request.headers.get("authorization")
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7)
    const payload = verifyJWT(token)
    if (payload) return { id: payload.userId, email: payload.email, role: payload.role || "user" }
  }

  const cookieToken = request.cookies.get("qrflow_token")?.value
  if (cookieToken) {
    const payload = verifyJWT(cookieToken)
    if (payload) return { id: payload.userId, email: payload.email, role: payload.role || "user" }
  }

  return null
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T[]> {
  const db = getPool()
  const result = await db.query(sql, params)
  return result.rows
}
