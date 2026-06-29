import { NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { qwen, QWEN_MODEL } from "@/lib/qwen"
import { getRequest, getAllVendors, insertQuote, updateRequestStatus, insertApproval } from "@/lib/db"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const vendors = await getAllVendors()
  const vendorProfiles = vendors.map((v) => `- ${v.id}: ${v.name} (${v.category}) rating: ${v.rating}/5`).join("\n")

  const { text } = await generateText({
    model: qwen(QWEN_MODEL),
    system: `Return JSON: {"quotes":[{"vendor_id":"...","unit_price":0,"delivery_days":0,"warranty":"...","notes":"..."}]}`,
    prompt: `Generate 3 realistic quotes for ${request.item} (${request.quantity} units, deadline: ${request.deadline}):\n\n${vendorProfiles}`,
  })

  let quotes = []
  try {
    const match = text.match(/\{[\s\S]*\}/)
    if (match) quotes = JSON.parse(match[0]).quotes || []
  } catch {}

  for (const quote of quotes) {
    await insertQuote({ request_id: id, vendor_id: quote.vendor_id, unit_price: quote.unit_price, delivery_days: quote.delivery_days, warranty: quote.warranty, notes: quote.notes })
  }

  await updateRequestStatus(id, "Quotes In")
  await insertApproval({ request_id: id, action: "quotes_received", actor: "Simulation Agent", note: `${quotes.length} quotes generated` })

  const db = getSupabaseAdmin()
  await db.from("notifications").insert({
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: "Quotes Received", message: `${quotes.length} vendor quotes received for ${request.item}`,
    type: "info", read: 0, created_at: new Date().toISOString(),
  })

  return NextResponse.json({ quotes })
}
