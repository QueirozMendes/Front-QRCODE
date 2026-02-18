import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error("Supabase environment variables not configured")
  }
  return createClient(url, key)
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin()
    const body = await request.json()
    const { scanId, name, email, phone, company, notes } = body

    if (!scanId) {
      return NextResponse.json({ error: "Scan ID is required" }, { status: 400 })
    }

    // Update scan record with lead data
    const { error } = await supabase
      .from("qr_scans")
      .update({
        lead_captured: true,
        lead_name: name,
        lead_email: email,
        lead_phone: phone,
        lead_company: company,
        lead_notes: notes,
      })
      .eq("id", scanId)

    if (error) {
      console.error("Error capturing lead:", error)
      return NextResponse.json({ error: "Failed to capture lead" }, { status: 500 })
    }

    // Also insert into form_submissions for centralized tracking
    await supabase.from("form_submissions").insert({
      form_type: "qr_lead_capture",
      name,
      email,
      phone,
      company,
      message: notes,
      metadata: { scan_id: scanId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Capture lead error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
