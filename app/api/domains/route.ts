import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { backupRow, deleteBackupRow } from "@/lib/replit-db"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Supabase not configured")
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

async function getAuthUser(request: NextRequest) {
  const authHeader = request.headers.get("Authorization")
  if (!authHeader?.startsWith("Bearer ")) return null
  const token = authHeader.split(" ")[1]
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  })
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const admin = getSupabaseAdmin()
    const { data: domains, error } = await admin
      .from("custom_domains")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) throw error
    return NextResponse.json({ domains: domains || [] })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { domain } = body

    if (!domain?.trim()) return NextResponse.json({ error: "Domínio é obrigatório" }, { status: 400 })

    const cleanDomain = domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "")

    const domainRegex = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/
    if (!domainRegex.test(cleanDomain)) {
      return NextResponse.json({ error: "Formato de domínio inválido" }, { status: 400 })
    }

    const admin = getSupabaseAdmin()

    const { data: profile } = await admin
      .from("profiles")
      .select("subscription")
      .eq("id", user.id)
      .single()

    if (profile && profile.subscription !== "master_hub") {
      return NextResponse.json({ error: "Domínio personalizado disponível apenas no plano Master Hub" }, { status: 403 })
    }

    const verificationToken = `qrflow-verify-${crypto.randomUUID().split("-")[0]}`

    const { data: domainRecord, error } = await admin
      .from("custom_domains")
      .insert({
        user_id: user.id,
        domain: cleanDomain,
        status: "pending",
        verification_token: verificationToken,
        dns_records: [
          { type: "CNAME", name: cleanDomain, value: "qrflow.com.br", purpose: "Redirecionamento" },
          { type: "TXT", name: cleanDomain, value: verificationToken, purpose: "Verificação de propriedade" },
        ],
      })
      .select()
      .single()

    if (error) {
      if (error.message?.includes("duplicate") || error.message?.includes("unique")) {
        return NextResponse.json({ error: "Este domínio já está cadastrado" }, { status: 409 })
      }
      throw error
    }

    backupRow("custom_domains", domainRecord).catch(() => {})

    return NextResponse.json({ domain: domainRecord })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) return NextResponse.json({ error: "ID é obrigatório" }, { status: 400 })

    const admin = getSupabaseAdmin()
    const { error } = await admin.from("custom_domains").delete().eq("id", id).eq("user_id", user.id)
    if (error) throw error

    deleteBackupRow("custom_domains", id).catch(() => {})

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
