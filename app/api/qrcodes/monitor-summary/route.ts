import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser, getPool } from "@/lib/db"
import { classifyDestination, summarizeDestinations } from "@/lib/qr-link-status"

export const dynamic = "force-dynamic"

/**
 * Read-only dashboard summary. No outbound requests, no writes, no background probes.
 * Scoping is enforced by the user_id predicate, not client-supplied IDs.
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const result = await db.query(
      "SELECT id, destination_url FROM qrcodes WHERE user_id = $1 ORDER BY created_at DESC LIMIT 500",
      [user.id],
    )
    const items = result.rows.map((row: { id: string; destination_url: string | null }) => ({
      id: row.id,
      status: classifyDestination(row.destination_url),
    }))
    return NextResponse.json(
      { summary: summarizeDestinations(result.rows), items, checkedRemotely: false, limitedTo: 500 },
      { headers: { "Cache-Control": "private, no-store" } },
    )
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
