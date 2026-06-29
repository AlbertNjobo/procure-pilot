import { NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { qwen, QWEN_MODEL } from "@/lib/qwen"
import { getRequest, updateRequestStatus, insertApproval, getAllVendors, createVendorToken, insertDocument } from "@/lib/db"
import { sendRFQEmail } from "@/lib/email"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const vendors = await getAllVendors()

  const { text } = await generateText({
    model: qwen(QWEN_MODEL),
    system: `Return JSON: {"rfq_id":"RFQ-XXX","subject":"...","body":"full email body","vendors_notified":[],"deadline":"..."}`,
    prompt: `Create RFQ for ${request.item} (${request.quantity} units, deadline: ${request.deadline}). Include a professional email body.`,
  })

  let rfqData = { rfq_id: `RFQ-${id}`, subject: "", body: "", vendors_notified: [] as string[], deadline: request.deadline }
  try {
    const match = text.match(/\{[\s\S]*\}/)
    if (match) rfqData = { ...rfqData, ...JSON.parse(match[0]) }
  } catch {}

  // Save RFQ document
  await insertDocument({
    request_id: id,
    type: "rfq",
    title: rfqData.rfq_id,
    content: rfqData,
  })

  const topVendors = vendors.sort((a, b) => b.rating - a.rating).slice(0, 3)
  const emailResults = []
  for (const vendor of topVendors) {
    try {
      const token = await createVendorToken(id, vendor.id)
      await sendRFQEmail({ to: vendor.email, vendorName: vendor.name, requestId: id, itemName: request.item, quantity: request.quantity, token, deadline: request.deadline })
      emailResults.push({ vendor: vendor.name, status: "sent", token })
    } catch {
      emailResults.push({ vendor: vendor.name, status: "failed" })
    }
  }

  await updateRequestStatus(id, "RFQ Sent")
  await insertApproval({ request_id: id, action: "rfq_sent", actor: "RFQ Agent", note: `RFQ sent to ${emailResults.filter((r) => r.status === "sent").length} vendors` })

  // Notify
  const db = getSupabaseAdmin()
  await db.from("notifications").insert({
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: "RFQ Sent", message: `RFQ for ${request.item} sent to ${emailResults.filter((r) => r.status === "sent").length} vendors`,
    type: "success", read: 0, created_at: new Date().toISOString(),
  })

  return NextResponse.json({ ...rfqData, email_results: emailResults })
}
