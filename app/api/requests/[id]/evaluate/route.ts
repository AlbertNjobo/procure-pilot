import { NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { qwen, QWEN_MODEL_STRONG } from "@/lib/qwen"
import { getRequest, updateRequestStatus, getQuotesByRequest, updateQuoteScore, insertApproval } from "@/lib/db"
import { sendFinanceReviewEmail } from "@/lib/email"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const quotes = await getQuotesByRequest(id)
  if (quotes.length === 0) return NextResponse.json({ error: "No quotes" }, { status: 400 })

  const quoteList = quotes.map((q) => `- ${q.vendor_name}: $${q.unit_price}/unit, ${q.delivery_days} days, ${q.warranty}`).join("\n")

  const { text } = await generateText({
    model: qwen(QWEN_MODEL_STRONG),
    system: `Return JSON: {"evaluations":[{"vendor_id":"...","score":85}],"recommended_vendor_id":"...","recommendation_reason":"..."}`,
    prompt: `Evaluate quotes for ${request.item}:\n${quoteList}`,
  })

  let result = { evaluations: [] as any[], recommended_vendor_id: "", recommendation_reason: "" }
  try {
    const match = text.match(/\{[\s\S]*\}/)
    if (match) result = JSON.parse(match[0])
  } catch {}

  for (const evaluation of result.evaluations) {
    await updateQuoteScore(evaluation.vendor_id, evaluation.score, evaluation.vendor_id === result.recommended_vendor_id)
  }

  await updateRequestStatus(id, "Evaluated")
  await insertApproval({ request_id: id, action: "quotes_evaluated", actor: "Evaluation Agent", note: result.recommendation_reason })

  try {
    const recommended = quotes.find((q) => q.vendor_id === result.recommended_vendor_id)
    await sendFinanceReviewEmail({
      to: "finance@company.com", requestId: id, itemName: request.item,
      recommendedVendor: recommended?.vendor_name || "Unknown", score: recommended?.score || 0,
      reasoning: result.recommendation_reason,
      allQuotes: quotes.map((q) => ({ vendor_name: q.vendor_name || "Unknown", score: q.score, unit_price: q.unit_price, recommended: q.recommended === 1 })),
    })
  } catch {}

  return NextResponse.json(result)
}
