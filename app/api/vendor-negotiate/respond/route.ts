import { NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { qwen, QWEN_MODEL } from "@/lib/qwen"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { negotiation_id, message, token } = body

  const db = getSupabaseAdmin()

  // Validate token
  if (token) {
    const { data: tokenData } = await db.from("vendor_tokens").select("used").eq("token", token).single()
    if (!tokenData) return NextResponse.json({ error: "Invalid token" }, { status: 403 })
  }

  // Save vendor message
  await db.from("negotiation_messages").insert({
    negotiation_id,
    sender: "vendor",
    message,
    created_at: new Date().toISOString(),
  })

  // Get negotiation context
  const { data: negotiation } = await db.from("negotiations").select("*, vendors(name)").eq("id", negotiation_id).single()
  if (!negotiation) return NextResponse.json({ error: "Not found" }, { status: 404 })

  // Get previous messages for context
  const { data: history } = await db
    .from("negotiation_messages")
    .select("sender, message")
    .eq("negotiation_id", negotiation_id)
    .order("created_at", { ascending: true })

  const chatHistory = (history || []).map((m: any) => `${m.sender}: ${m.message}`).join("\n")

  const { text } = await generateText({
    model: qwen(QWEN_MODEL),
    system: `You are Robert Brown, a procurement negotiation agent. You are negotiating pricing with a vendor for a purchase request. Be professional, firm but fair. Analyze the vendor's response and either counter-offer, accept, or ask for more information. Keep responses concise.`,
    prompt: `Negotiation context:\n- Item: ${negotiation.request_id}\n- Initial bid: $${negotiation.initial_bid}\n- Current bid: $${negotiation.current_bid}\n- Round: ${negotiation.round}\n\nChat history:\n${chatHistory}\n\nVendor's latest message: ${message}\n\nRespond as the negotiation agent. If the vendor offers a discount, acknowledge it and either counter or accept. If they maintain pricing, acknowledge and explain next steps.`,
  })

  // Save agent response
  await db.from("negotiation_messages").insert({
    negotiation_id,
    sender: "agent",
    message: text,
    created_at: new Date().toISOString(),
  })

  // Check if vendor offered a discount and update bid
  let newBid = negotiation.current_bid
  const discountMatch = message.match(/(\d+)%\s*discount/i)
  if (discountMatch) {
    const pct = parseInt(discountMatch[1])
    newBid = negotiation.current_bid * (1 - pct / 100)
    await db.from("negotiations").update({
      current_bid: Math.round(newBid * 100) / 100,
      status: "ongoing",
      round: negotiation.round + 1,
    }).eq("id", negotiation_id)
  } else if (message.toLowerCase().includes("maintain") || message.toLowerCase().includes("no discount")) {
    await db.from("negotiations").update({
      status: "best_price_offered",
      round: negotiation.round + 1,
    }).eq("id", negotiation_id)
  }

  return NextResponse.json({ reply: text, new_bid: newBid !== negotiation.current_bid ? newBid : null })
}
