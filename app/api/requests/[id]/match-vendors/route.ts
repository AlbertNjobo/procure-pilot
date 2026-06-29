import { NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { qwen, QWEN_MODEL } from "@/lib/qwen"
import { getRequest, updateRequestStatus, getAllVendors, insertApproval } from "@/lib/db"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const vendors = await getAllVendors()
  const vendorList = vendors.map((v) => `- ${v.id}: ${v.name} (${v.category}) rating: ${v.rating}`).join("\n")

  const { text } = await generateText({
    model: qwen(QWEN_MODEL),
    system: `Return JSON only: {"category":"...", "matched_vendors":[{"id":"...","name":"...","reason":"..."}], "summary":"..."}`,
    prompt: `Match this request to top 3 vendors:\n\n${request.item} (${request.quantity} units, ${request.department})\n\nVENDORS:\n${vendorList}`,
  })

  try {
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) throw new Error("No JSON")
    const result = JSON.parse(match[0])
    await updateRequestStatus(id, "Vendor Match")
    await insertApproval({ request_id: id, action: "vendors_matched", actor: "Vendor Agent", note: result.summary })
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: "Failed to parse" }, { status: 500 })
  }
}
