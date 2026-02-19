import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, key)
}

export async function POST(req: NextRequest) {
  try {
    const admin = getSupabaseAdmin()

    const { error: tableCheck } = await admin.from("notifications").select("id").limit(1)

    if (tableCheck && tableCheck.code === "42P01") {
      const { error } = await admin.rpc("exec_sql", {
        sql: `
          CREATE TABLE IF NOT EXISTS notifications (
            id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id uuid NOT NULL,
            title text NOT NULL,
            message text NOT NULL,
            type text DEFAULT 'info',
            link text DEFAULT '/dashboard',
            read boolean DEFAULT false,
            created_at timestamptz DEFAULT now()
          );
          CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
          CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
        `,
      })

      if (error) {
        return NextResponse.json({ error: "Could not create table via RPC, creating manually...", details: error.message }, { status: 500 })
      }

      return NextResponse.json({ success: true, message: "Notifications table created" })
    }

    return NextResponse.json({ success: true, message: "Table already exists" })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
