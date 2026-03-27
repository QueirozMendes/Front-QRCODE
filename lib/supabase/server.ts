import { getPool } from "@/lib/db"
import { cookies } from "next/headers"
import { verifyJWT } from "@/lib/auth-server"

export async function createClient() {
  const db = getPool()

  const cookieStore = await cookies()
  const token = cookieStore.get("qrflow_token")?.value
  const payload = token ? verifyJWT(token) : null
  const userId = payload?.userId || null

  return {
    auth: {
      getUser: async () => {
        if (!userId) return { data: { user: null }, error: new Error("Not authenticated") }
        const result = await db.query("SELECT id, email FROM profiles WHERE id = $1", [userId])
        const profile = result.rows[0]
        if (!profile) return { data: { user: null }, error: new Error("User not found") }
        return { data: { user: { id: profile.id, email: profile.email } }, error: null }
      },
    },
    from: (table: string) => ({
      select: (cols?: string) => ({
        eq: (col: string, val: any) => ({
          single: async () => {
            try {
              const result = await db.query(`SELECT ${cols || "*"} FROM ${table} WHERE ${col} = $1 LIMIT 1`, [val])
              return { data: result.rows[0] || null, error: null }
            } catch (e: any) {
              return { data: null, error: e }
            }
          },
        }),
      }),
    }),
  }
}

export const createServerClient = createClient
