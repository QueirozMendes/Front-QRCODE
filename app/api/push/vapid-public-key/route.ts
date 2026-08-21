import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"
import { getVapidPublicKey } from "@/lib/push-notifications"

export async function GET(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  try {
    return NextResponse.json({ publicKey: getVapidPublicKey() })
  } catch (error) {
    console.error("VAPID public key error:", error)
    return NextResponse.json({ error: "Notificações indisponíveis" }, { status: 503 })
  }
}