import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"

export const dynamic = "force-dynamic"

/** Read-only configuration check. Never returns API keys or webhook tokens. */
export async function GET(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
  if (user.role !== "master") return NextResponse.json({ error: "Acesso negado" }, { status: 403 })

  return NextResponse.json({
    provider: "asaas",
    environment: ["sandbox", "production"].includes(process.env.ASAAS_ENVIRONMENT || "")
      ? process.env.ASAAS_ENVIRONMENT
      : "not_configured",
    apiKeyConfigured: Boolean(process.env.ASAAS_API_KEY),
    webhookTokenConfigured: Boolean(process.env.ASAAS_WEBHOOK_TOKEN),
    readyForCheckout: Boolean(
      process.env.ASAAS_API_KEY &&
      process.env.ASAAS_WEBHOOK_TOKEN &&
      ["sandbox", "production"].includes(process.env.ASAAS_ENVIRONMENT || "")
    ),
    note: "Verificação de configuração, sem chamada à API Asaas ou teste de cobrança.",
  }, { headers: { "Cache-Control": "private, no-store" } })
}
