import { NextResponse } from "next/server"

export async function POST() {
  return NextResponse.json({ success: true, message: "Notifications table already exists in Replit DB" })
}
