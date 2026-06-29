import { NextRequest, NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token")
  if (!token) return NextResponse.json({ error: "Token required" }, { status: 400 })

  const db = getSupabaseAdmin()
  const { data: tokenData } = await db.from("vendor_tokens").select("request_id, vendor_id, used").eq("token", token).single()
  if (!tokenData) return NextResponse.json({ error: "Invalid token" }, { status: 404 })

  const { data: negotiation } = await db
    .from("negotiations")
    .select("*, vendors(name)")
    .eq("request_id", tokenData.request_id)
    .eq("vendor_id", tokenData.vendor_id)
    .single()

  if (!negotiation) return NextResponse.json({ error: "No negotiation found" }, { status: 404 })

  const { data: messages } = await db
    .from("negotiation_messages")
    .select("*")
    .eq("negotiation_id", negotiation.id)
    .order("created_at", { ascending: true })

  const bidHistory = [
    { amount: negotiation.initial_bid, date: negotiation.created_at },
    ...(negotiation.current_bid !== negotiation.initial_bid
      ? [{ amount: negotiation.current_bid, date: new Date().toISOString() }]
      : []),
  ]

  return NextResponse.json({
    id: negotiation.id,
    request_id: tokenData.request_id,
    vendor_name: (negotiation.vendors as any)?.name,
    status: negotiation.status,
    current_bid: negotiation.current_bid,
    initial_bid: negotiation.initial_bid,
    messages: messages || [],
    bid_history: bidHistory,
  })
}
