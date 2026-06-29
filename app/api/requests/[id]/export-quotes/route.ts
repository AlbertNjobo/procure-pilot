import { NextRequest, NextResponse } from "next/server"
import { getRequest, getQuotesByRequest, parseLineItems } from "@/lib/db"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const quotes = await getQuotesByRequest(id)
  const lineItems = parseLineItems(request.line_items)

  const rows = [
    ["Request ID", "Item", "Department", "Deadline", "Total"],
    [request.id, request.item, request.department, request.deadline, String(request.estimated_total)],
    [],
    ["Line Items"],
    ["Description", "Qty", "Unit Price", "Subtotal", "Notes"],
    ...lineItems.map((i) => [i.description, String(i.quantity), String(i.unit_price), String(i.quantity * i.unit_price), i.notes || ""]),
    [],
    ["Vendor Quotes"],
    ["Vendor", "Price", "Days", "Warranty", "Score", "Rec"],
    ...quotes.map((q) => [q.vendor_name || "?", String(q.unit_price), String(q.delivery_days), q.warranty, String(q.score), q.recommended === 1 ? "Y" : "N"]),
  ]

  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="${id}-quotes.csv"` } })
}
