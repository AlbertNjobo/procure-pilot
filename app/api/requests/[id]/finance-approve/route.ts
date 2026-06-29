import { NextRequest, NextResponse } from "next/server"
import { getRequest, updateRequestStatus, insertApproval } from "@/lib/db"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (request.status !== "Evaluated") {
    return NextResponse.json({ error: "Request has not been evaluated yet" }, { status: 400 })
  }

  await updateRequestStatus(id, "Finance Approved")
  await insertApproval({ request_id: id, action: "finance_approved", actor: "Finance Team" })

  return NextResponse.json({ success: true, status: "Finance Approved" })
}
