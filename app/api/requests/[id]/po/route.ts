import { NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { qwen, QWEN_MODEL } from "@/lib/qwen"
import { getRequest, getQuotesByRequest, updateRequestStatus, insertApproval, parseLineItems, insertDocument } from "@/lib/db"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const quotes = await getQuotesByRequest(id)
  const recommended = quotes.find((q) => q.recommended === 1)
  if (!recommended) return NextResponse.json({ error: "No recommended vendor" }, { status: 400 })

  const lineItems = parseLineItems(request.line_items)
  const { text } = await generateText({
    model: qwen(QWEN_MODEL),
    system: `Return JSON: {"po_number":"PO-XXX","items":[{"description":"...","quantity":1,"unit_price":0,"total":0}],"subtotal":0,"tax":0,"total":0,"terms":"...","delivery_date":"YYYY-MM-DD"}`,
    prompt: `PO for: ${lineItems.map((i) => `${i.description} x${i.quantity} @ $${i.unit_price}`).join(", ")}. Tax 8%. Vendor: ${recommended.vendor_name}.`,
  })

  let result = { po_number: `PO-${id}`, items: [] as any[], subtotal: 0, tax: 0, total: 0, terms: "", delivery_date: "" }
  try {
    const match = text.match(/\{[\s\S]*\}/)
    if (match) result = { ...result, ...JSON.parse(match[0]) }
  } catch {}

  // Save PO document
  await insertDocument({
    request_id: id,
    type: "po",
    title: result.po_number,
    content: { ...result, vendor_name: recommended.vendor_name, request_id: id },
  })

  await updateRequestStatus(id, "PO Issued")
  await insertApproval({ request_id: id, action: "po_generated", actor: "PO Agent", note: `PO ${result.po_number}` })

  const db = getSupabaseAdmin()
  await db.from("notifications").insert({
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: "PO Generated", message: `Purchase Order ${result.po_number} generated for ${request.item}`,
    type: "success", read: 0, created_at: new Date().toISOString(),
  })

  return NextResponse.json(result)
}
