import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"

/**
 * Deprecated endpoint — kept for backwards compatibility with the UI.
 * With per-user Baileys instances, every authenticated user is implicitly
 * the "owner" of their own WhatsApp connection. There's nothing to claim.
 */
export async function GET(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
  return NextResponse.json({
    owner: { id: user.id, name: "", email: user.email || "" },
    isOwner: true,
  })
}

export async function POST(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
  return NextResponse.json({ success: true })
}
