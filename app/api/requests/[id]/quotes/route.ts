import { NextRequest, NextResponse } from "next/server"
import { getQuotesByRequest, insertQuote, updateRequestStatus, getRequest } from "@/lib/db"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  return NextResponse.json(await getQuotesByRequest(id))
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await req.json()
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const quote = await insertQuote({
    request_id: id,
    vendor_id: body.vendor_id,
    unit_price: body.unit_price,
    delivery_days: body.delivery_days,
    warranty: body.warranty || "",
    notes: body.notes || "",
  })

  const quotes = await getQuotesByRequest(id)
  if (quotes.length >= 3 && request.status === "RFQ Sent") {
    await updateRequestStatus(id, "Quotes In")
  }

  return NextResponse.json(quote, { status: 201 })
}
