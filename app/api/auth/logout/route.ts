import { type NextRequest, NextResponse } from "next/server"
import { COOKIE_NAME } from "@/lib/auth-server"
import { getAuthUser } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (user?.role === "master") {
      const { disconnectWA } = await import("@/lib/wa-engine")
      await disconnectWA().catch(() => {})
    }
  } catch {}

  const response = NextResponse.json({ success: true })
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  })
  return response
}
