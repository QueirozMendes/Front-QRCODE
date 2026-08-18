import { type NextRequest, NextResponse } from "next/server"
import { getPool, getAuthUser } from "@/lib/db"
import { PLAN_PRICES, PLAN_NAMES, type PlanType, type BillingCycle } from "@/lib/mercadopago"
import { generateReciboPdf, generateContratoPdf, type DocumentData } from "@/lib/documents"
import { sendEmail } from "@/lib/gmail"
import { COMPANY } from "@/lib/company"

export const runtime = "nodejs"

let columnsDone = false
async function ensureColumns(db: any) {
  if (columnsDone) return
  try {
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone TEXT`)
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cpf TEXT`)
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS contract_number TEXT`)
    await db.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subscription_ends_at TIMESTAMP`)
  } catch {}
  columnsDone = true
}

function fmtBR(date: Date): string {
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" })
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function genDocNumber(prefix: string): string {
  const d = new Date()
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `${prefix}-${ymd}-${random}`
}

// PATCH — atualizar nome e CPF/CNPJ do cliente (usado nos documentos)
export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const roleRes = await db.query("SELECT role FROM profiles WHERE id = $1", [user.id])
    if (roleRes.rows[0]?.role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const body = await request.json().catch(() => ({}))
    const { userId, fullName, cpf } = body as { userId?: string; fullName?: string; cpf?: string }
    if (!userId) return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400 })

    const name = (fullName || "").trim().slice(0, 120)
    const doc = (cpf || "").trim().slice(0, 25)
    if (!name) return NextResponse.json({ error: "Nome não pode ficar vazio" }, { status: 400 })

    await ensureColumns(db)
    const upd = await db.query(
      `UPDATE profiles SET full_name = $1, cpf = $2, updated_at = NOW() WHERE id = $3 RETURNING id, full_name, cpf`,
      [name, doc || null, userId]
    )
    if (!upd.rows[0]) return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 })

    return NextResponse.json({ success: true, user: upd.rows[0] })
  } catch (error) {
    console.error("[admin/documents] PATCH error:", error)
    return NextResponse.json({ error: "Erro ao salvar dados do cliente" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const db = getPool()
    const roleRes = await db.query("SELECT role FROM profiles WHERE id = $1", [user.id])
    if (roleRes.rows[0]?.role !== "master") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const body = await request.json().catch(() => ({}))
    const { userId, type, action, billingCycle } = body as {
      userId?: string
      type?: "recibo" | "contrato"
      action?: "download" | "email"
      billingCycle?: BillingCycle
    }
    if (!userId || (type !== "recibo" && type !== "contrato")) {
      return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400 })
    }

    await ensureColumns(db)
    const res = await db.query(
      `SELECT id, email, full_name, phone, cpf, subscription, subscription_ends_at, contract_number, created_at
       FROM profiles WHERE id = $1`,
      [userId]
    )
    const client = res.rows[0]
    if (!client) return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 })

    // Documentos de cobrança só fazem sentido para planos pagos
    if (!["start", "avancado", "master_hub"].includes(client.subscription)) {
      return NextResponse.json(
        { error: "Este cliente está em trial (ou sem plano pago). Documentos só podem ser gerados para assinaturas pagas." },
        { status: 400 }
      )
    }
    const plan = client.subscription as PlanType
    const cycle: BillingCycle = billingCycle === "yearly" ? "yearly" : "monthly"
    const price = PLAN_PRICES[plan][cycle]

    const start = new Date()
    const end = new Date(start)
    if (cycle === "yearly") end.setFullYear(end.getFullYear() + 1)
    else end.setMonth(end.getMonth() + 1)

    // Contrato reaproveita o número existente do cliente; recibo sempre gera um novo
    let docNumber: string
    if (type === "contrato") {
      if (client.contract_number) {
        docNumber = client.contract_number
      } else {
        // Alocação atômica: só grava se ainda estiver NULL; em corrida, relê o vencedor
        const candidate = genDocNumber("QRF")
        const upd = await db.query(
          "UPDATE profiles SET contract_number = $1 WHERE id = $2 AND contract_number IS NULL RETURNING contract_number",
          [candidate, userId]
        )
        if (upd.rows[0]) {
          docNumber = upd.rows[0].contract_number
        } else {
          const reread = await db.query("SELECT contract_number FROM profiles WHERE id = $1", [userId])
          docNumber = reread.rows[0]?.contract_number || candidate
        }
      }
    } else {
      docNumber = genDocNumber("REC")
    }

    const data: DocumentData = {
      docNumber,
      clientName: client.full_name || client.email,
      clientEmail: client.email,
      clientCpf: client.cpf,
      clientPhone: client.phone,
      planName: PLAN_NAMES[plan],
      billingCycle: cycle,
      price,
      startDate: fmtBR(start),
      endDate: fmtBR(end),
      issueDate: fmtBR(new Date()),
    }

    const pdf = type === "recibo" ? generateReciboPdf(data) : generateContratoPdf(data)
    const filename = `${type === "recibo" ? "fatura-recibo" : "contrato"}-${docNumber}.pdf`

    if (action === "email") {
      const label = type === "recibo" ? "Fatura/Recibo" : "Contrato de Assinatura"
      const firstName = escapeHtml((data.clientName || "").split(" ")[0])
      await sendEmail({
        to: client.email,
        subject: `${label} — QR Flow (${docNumber})`,
        html: `
          <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;">
            <h2 style="color:#4c1d95;">QR Flow — ${label}</h2>
            <p>Olá, <strong>${firstName}</strong>!</p>
            <p>Segue em anexo o documento <strong>${label} nº ${docNumber}</strong>, referente à sua assinatura do plano <strong>${data.planName}</strong>.</p>
            <p>Qualquer dúvida, é só responder este email ou falar com a gente pelo WhatsApp (11) 96092-6422.</p>
            <p style="color:#64748b;font-size:13px;margin-top:24px;">${COMPANY.name} — CNPJ ${COMPANY.cnpj}<br/>${COMPANY.address}</p>
          </div>`,
        attachments: [{ filename, content: pdf, contentType: "application/pdf" }],
      })
      return NextResponse.json({ success: true, docNumber, emailedTo: client.email })
    }

    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    console.error("[admin/documents] error:", error)
    return NextResponse.json({ error: "Erro ao gerar documento" }, { status: 500 })
  }
}
