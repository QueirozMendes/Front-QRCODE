import { type NextRequest, NextResponse } from "next/server"
import { COOKIE_NAME } from "@/lib/auth-server"

export async function POST(request: NextRequest) {
  // Note: we no longer disconnect the WhatsApp instance on logout. Each user
  // now has their own persistent Baileys session, so leaving the socket alive
  // means they don't have to scan the QR again on next login.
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
