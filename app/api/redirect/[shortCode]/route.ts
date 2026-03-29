import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest, context: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = await context.params
  try {
    const db = getPool()
    const qr = await db.query(
      "SELECT id, destination_url FROM qrcodes WHERE short_code = $1 LIMIT 1",
      [shortCode]
    )
    if (!qr.rows[0]?.destination_url) return new NextResponse("Não encontrado", { status: 404 })
    let url = qr.rows[0].destination_url
    if (!/^https?:\/\//i.test(url)) url = "https://" + url
    return NextResponse.redirect(url, { status: 302 })
  } catch {
    return new NextResponse("Erro interno", { status: 500 })
  }
}
