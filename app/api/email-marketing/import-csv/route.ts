import { type NextRequest, NextResponse } from "next/server"
import { getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 })

    const body = await request.json()
    const { csv_text } = body

    if (!csv_text) return NextResponse.json({ error: "Texto CSV obrigatório" }, { status: 400 })

    const lines = csv_text.trim().split(/\r?\n/)
    if (lines.length < 2) return NextResponse.json({ error: "CSV deve ter pelo menos cabeçalho e uma linha" }, { status: 400 })

    const headers = lines[0].split(",").map((h: string) => h.trim().toLowerCase())
    const emailIdx = headers.findIndex((h: string) => h === "email" || h === "e-mail")
    const nameIdx = headers.findIndex((h: string) => h === "nome" || h === "name")

    if (emailIdx === -1) return NextResponse.json({ error: "CSV deve ter coluna 'email'" }, { status: 400 })

    const contacts: Array<{ email: string; name?: string }> = []
    const errors: string[] = []

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c: string) => c.trim().replace(/^"|"$/g, ""))
      const email = cols[emailIdx]
      if (!email || !email.includes("@")) {
        errors.push(`Linha ${i + 1}: email inválido "${email}"`)
        continue
      }
      contacts.push({
        email,
        name: nameIdx >= 0 ? cols[nameIdx] || undefined : undefined,
      })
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
