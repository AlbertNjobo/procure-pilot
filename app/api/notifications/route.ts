import { NextRequest, NextResponse } from "next/server"
import { getNotifications } from "@/lib/db"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function GET() {
  return NextResponse.json(await getNotifications())
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { title, message, type } = body

  if (!title || !message) {
    return NextResponse.json({ error: "Title and message required" }, { status: 400 })
  }

  const db = getSupabaseAdmin()
  const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

  await db.from("notifications").insert({
    id,
    title,
    message,
    type: type || "info",
    read: 0,
    created_at: new Date().toISOString(),
  })

  return NextResponse.json({ success: true, id })
}
