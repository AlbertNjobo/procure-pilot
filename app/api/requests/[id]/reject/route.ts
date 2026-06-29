import { NextRequest, NextResponse } from "next/server"
import { getRequest, updateRequestStatus, insertApproval } from "@/lib/db"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (request.status !== "Pending Approval") {
    return NextResponse.json({ error: "Can only reject pending requests" }, { status: 400 })
  }

  await updateRequestStatus(id, "Changes Requested")
  await insertApproval({ request_id: id, action: "changes_requested", actor: "Department Manager", note: body.reason || "Changes requested" })

  const db = getSupabaseAdmin()
  await db.from("notifications").insert({
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: "Changes Requested", message: `${id} — ${request.item}: ${body.reason || "Changes requested"}`,
    type: "warning", read: 0, created_at: new Date().toISOString(),
  })

  return NextResponse.json({ success: true, status: "Changes Requested" })
}
