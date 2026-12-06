import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"

function isEmail(str: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str.trim())
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { csv_text } = body as { csv_text?: string }

    if (!csv_text?.trim()) return NextResponse.json({ error: "Texto obrigatório" }, { status: 400 })

    const lines = csv_text.trim().split(/\r?\n/).map((l: string) => l.trim()).filter(Boolean)
    if (lines.length === 0) return NextResponse.json({ error: "Nenhuma linha encontrada" }, { status: 400 })

    const contacts: Array<{ email: string; name?: string }> = []
    const errors: string[] = []

    const sep = lines[0].includes(";") ? ";" : ","
    const firstCols = lines[0].split(sep).map((c: string) => c.trim().toLowerCase().replace(/^"|"$/g, ""))
    const emailIdx = firstCols.findIndex((h) => h === "email" || h === "e-mail")

    if (emailIdx !== -1) {
      const nameIdx = firstCols.findIndex((h) => h === "nome" || h === "name")
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i]) continue
        const cols = lines[i].split(sep).map((c: string) => c.trim().replace(/^"|"$/g, ""))
        const email = cols[emailIdx]?.trim()
        if (!email || !isEmail(email)) {
          errors.push(`Linha ${i + 1}: email inválido "${email}"`)
          continue
        }
        contacts.push({
          email,
          name: nameIdx >= 0 ? cols[nameIdx] || undefined : undefined,
        })
      }
    } else {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim()
        if (!line) continue

        if (isEmail(line)) {
          contacts.push({ email: line })
          continue
        }

        const cols = line.split(sep).map((c: string) => c.trim().replace(/^"|"$/g, ""))
        const emailCol = cols.find((c) => isEmail(c))
        if (emailCol) {
          const nameCol = cols.find((c) => !isEmail(c) && c.length > 0)
          contacts.push({ email: emailCol, name: nameCol })
        } else {
          if (i === 0 && !isEmail(line)) {
            continue
          }
          errors.push(`Linha ${i + 1}: e-mail não encontrado em "${line}"`)
        }
      }
    }

    if (contacts.length === 0) {
      return NextResponse.json(
        { error: "Nenhum e-mail válido encontrado. Verifique o conteúdo e tente novamente.", errors },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      contacts,
      total: contacts.length,
      errors,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
