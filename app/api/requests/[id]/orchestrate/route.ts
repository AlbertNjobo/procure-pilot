import { NextRequest, NextResponse } from "next/server"
import { getRequest } from "@/lib/db"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const startFrom = body.start_from || "policy-check"

  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const steps = ["policy-check", "match-vendors", "rfq", "simulate-quotes", "evaluate"]
  const startIdx = steps.indexOf(startFrom)
  if (startIdx === -1) return NextResponse.json({ error: `Unknown step: ${startFrom}` }, { status: 400 })

  const results = []
  const baseUrl = req.nextUrl.origin

  for (let i = startIdx; i < steps.length; i++) {
    const step = steps[i]
    try {
      const res = await fetch(`${baseUrl}/api/requests/${id}/${step}`, { method: "POST", headers: { "Content-Type": "application/json" } })
      const data = await res.json()
      results.push({ step, status: res.ok ? "success" : "error", message: data.summary || data.recommendation_reason || data.error || `${step} completed`, data })
      if (!res.ok) break
    } catch (err) {
      results.push({ step, status: "error", message: err instanceof Error ? err.message : "Unknown error" })
      break
    }
  }

  return NextResponse.json({ steps: results })
}
