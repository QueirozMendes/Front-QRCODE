import { timingSafeEqual } from "node:crypto"
import { NextResponse } from "next/server"
import { getPool } from "@/lib/db"
import { processAsaasFiscal } from "@/lib/asaas-fiscal"

export const runtime = "nodejs"
export const maxDuration = 300
export async function POST(request: Request) {
  const secret = process.env.ASAAS_FISCAL_WORKER_TOKEN
  if (!secret) return NextResponse.json({ error: "Worker not configured" }, { status: 503 })
  const actual = Buffer.from(request.headers.get("authorization") || "")
  const expected = Buffer.from(`Bearer ${secret}`)
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  try { return NextResponse.json(await processAsaasFiscal(getPool())) }
  catch { return NextResponse.json({ error: "Fiscal worker unavailable" }, { status: 503 }) }
}
