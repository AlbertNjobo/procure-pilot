import { NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { qwen, QWEN_MODEL } from "@/lib/qwen"
import { getRequest, updateRequestStatus, insertApproval, getPolicyDocuments, updateRequestEstimatedTotal } from "@/lib/db"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const policies = await getPolicyDocuments()
  const policyContext = policies.map((p) => `## ${p.title}\n${p.content}`).join("\n\n")

  const { text } = await generateText({
    model: qwen(QWEN_MODEL),
    system: `You are a procurement policy compliance checker. Return JSON only.\n\nFormat: {"compliant": true/false, "violations": [], "recommendations": [], "estimated_total": 0, "summary": "..."}`,
    prompt: `Check if this request is compliant:\n\n- Item: ${request.item}\n- Quantity: ${request.quantity}\n- Department: ${request.department}\n- Deadline: ${request.deadline}\n- Justification: ${request.justification}\n\nPOLICIES:\n${policyContext}`,
  })

  try {
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) throw new Error("No JSON")
    const result = JSON.parse(match[0])

    if (result.compliant) {
      await updateRequestStatus(id, "Policy Check")
      await insertApproval({ request_id: id, action: "policy_approved", actor: "Policy Agent", note: result.summary })
    } else {
      await updateRequestStatus(id, "Changes Requested")
      await insertApproval({ request_id: id, action: "policy_violation", actor: "Policy Agent", note: `Violations: ${result.violations.join("; ")}` })
    }

    if (result.estimated_total > 0) await updateRequestEstimatedTotal(id, result.estimated_total)
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: "Failed to parse response" }, { status: 500 })
  }
}
