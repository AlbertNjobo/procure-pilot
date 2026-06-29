import { NextRequest, NextResponse } from "next/server"
import { getRequest, getQuotesByRequest } from "@/lib/db"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const quotes = await getQuotesByRequest(id)
  return NextResponse.json({ ...request, quotes })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json()
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const allowedStatuses = ["Draft", "Changes Requested"]
  if (!allowedStatuses.includes(request.status)) {
    return NextResponse.json({ error: "Can only edit draft or rejected requests" }, { status: 400 })
  }

  const db = getSupabaseAdmin()
  const updates: Record<string, any> = { updated_at: new Date().toISOString() }

  if (body.item !== undefined) updates.item = body.item
  if (body.quantity !== undefined) updates.quantity = body.quantity
  if (body.specifications !== undefined) updates.specifications = body.specifications
  if (body.department !== undefined) updates.department = body.department
  if (body.deadline !== undefined) updates.deadline = body.deadline
  if (body.justification !== undefined) updates.justification = body.justification
  if (body.line_items !== undefined) updates.line_items = JSON.stringify(body.line_items)
  if (body.estimated_total !== undefined) updates.estimated_total = body.estimated_total

  updates.status = "Pending Approval"

  await db.from("requests").update(updates).eq("id", id)

  return NextResponse.json({ success: true })
}
