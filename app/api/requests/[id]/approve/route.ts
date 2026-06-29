import { NextRequest, NextResponse } from "next/server"
import { getRequest, updateRequestStatus, insertApproval } from "@/lib/db"
import { getSupabaseAdmin } from "@/lib/supabase"

async function createNotification(title: string, message: string, type: string = "info") {
  const db = getSupabaseAdmin()
  await db.from("notifications").insert({
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title, message, type, read: 0, created_at: new Date().toISOString(),
  })
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (request.status !== "Pending Approval") {
    return NextResponse.json({ error: "Request is not pending approval" }, { status: 400 })
  }

  await updateRequestStatus(id, "Approved")
  await insertApproval({ request_id: id, action: "approved", actor: body.actor || "Department Manager" })
  await createNotification("Request Approved", `${id} — ${request.item} approved by ${body.actor || "Manager"}`, "success")

  return NextResponse.json({ success: true, status: "Approved" })
}
