import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"
import { ensureChatbotSchema } from "@/lib/chatbot-engine"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    await ensureChatbotSchema()
    return NextResponse.json({ ok: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
