import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const token = authHeader.replace("Bearer ", "")
    const admin = getSupabaseAdmin()

    const { data: { user }, error: authError } = await admin.auth.getUser(token)
    if (authError || !user) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get("search") || ""
    const campaignId = searchParams.get("campaign")
    const exportAll = searchParams.get("export") === "true"
    const page = parseInt(searchParams.get("page") || "1")
    const limit = exportAll ? 5000 : parseInt(searchParams.get("limit") || "50")
    const offset = (page - 1) * limit

    const buildFilteredQuery = (baseQuery: any) => {
      let q = baseQuery
      if (campaignId && campaignId !== "all") {
        q = q.eq("campaign_id", campaignId)
      }
      if (search) {
        q = q.or(`name.ilike.%${search}%,email.ilike.%${search}%,company.ilike.%${search}%,phone.ilike.%${search}%`)
      }
      return q
    }

    let paginatedQuery = buildFilteredQuery(
      admin
        .from("leads")
        .select("*, campaigns(name)", { count: "exact" })
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
    )

    if (!exportAll) {
      paginatedQuery = paginatedQuery.range(offset, offset + limit - 1)
    }

    let statsQuery = buildFilteredQuery(
      admin
        .from("leads")
        .select("email, phone, company")
        .eq("user_id", user.id)
    )

    const [leadsRes, statsRes, campaignsRes] = await Promise.all([
      paginatedQuery,
      statsQuery,
      admin
        .from("campaigns")
        .select("id, name")
        .eq("user_id", user.id)
        .order("name", { ascending: true }),
    ])

    const leads = leadsRes.data || []
    const totalCount = leadsRes.count || 0
    const allFiltered = statsRes.data || []
    const campaigns = campaignsRes.data || []

    const withEmail = allFiltered.filter((l: any) => l.email).length
    const withPhone = allFiltered.filter((l: any) => l.phone).length
    const withCompany = allFiltered.filter((l: any) => l.company).length

    return NextResponse.json({
      leads,
      campaigns,
      totalCount,
      stats: {
        total: totalCount,
        withEmail,
        withPhone,
        withCompany,
      },
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching leads:", error)
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
