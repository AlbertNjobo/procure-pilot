import { NextRequest, NextResponse } from "next/server"
import { listRequests, createRequest, getNextRequestId } from "@/lib/db"

export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get("status") || undefined
  const requests = await listRequests(status)
  return NextResponse.json(requests)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const id = await getNextRequestId()
  const lineItems = body.line_items || []
  const totalFromLineItems = lineItems.reduce(
    (sum: number, item: { quantity: number; unit_price: number }) => sum + item.quantity * item.unit_price,
    0
  )
  const request = await createRequest({
    id,
    item: body.item,
    quantity: body.quantity,
    specifications: body.specifications || "",
    department: body.department,
    requested_by: body.requested_by || "Priya Sharma",
    deadline: body.deadline,
    justification: body.justification || "",
    line_items: JSON.stringify(lineItems),
    status: "Pending Approval",
    estimated_total: body.estimated_total || totalFromLineItems,
  })
  return NextResponse.json(request, { status: 201 })
}
