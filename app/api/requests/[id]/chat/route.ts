import { streamText, convertToModelMessages, type UIMessage } from "ai"
import { qwen, QWEN_MODEL } from "@/lib/qwen"
import { getRequest, getQuotesByRequest, parseLineItems, getApprovalsByRequest } from "@/lib/db"

export const maxDuration = 30

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { messages }: { messages: UIMessage[] } = await req.json()

  const request = await getRequest(id)
  if (!request) return new Response("Not found", { status: 404 })

  const quotes = await getQuotesByRequest(id)
  const lineItems = parseLineItems(request.line_items)
  const approvals = await getApprovalsByRequest(id)

  const quoteSummary = quotes.map((q) => `${q.vendor_name}: $${q.unit_price}/unit, ${q.delivery_days}d, ${q.warranty}, score: ${q.score}/100${q.recommended === 1 ? " (RECOMMENDED)" : ""}`).join("\n")
  const approvalSummary = approvals.map((a) => `${a.action} by ${a.actor}: ${a.note || "—"}`).join("\n")

  const system = `You are an AI procurement assistant. Answer questions about this request.\n\nREQUEST: ${request.id} — ${request.item} (x${request.quantity}) — ${request.department} — Status: ${request.status}\nLINE ITEMS: ${lineItems.map((i) => `${i.description} x${i.quantity} @ $${i.unit_price}`).join(", ")}\nQUOTES:\n${quoteSummary || "None yet"}\nACTIONS:\n${approvalSummary || "None yet"}\n\nBe concise and data-driven.`

  const result = streamText({ model: qwen(QWEN_MODEL), system, messages: await convertToModelMessages(messages) })
  return result.toUIMessageStreamResponse()
}
