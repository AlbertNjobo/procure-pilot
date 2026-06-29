import { NextRequest, NextResponse } from "next/server"
import ReactPDF from "@react-pdf/renderer"
import React from "react"
import { getRequest, getQuotesByRequest, parseLineItems } from "@/lib/db"
import { PurchaseOrderDocument } from "@/components/pdf/purchase-order"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const quotes = await getQuotesByRequest(id)
  const recommended = quotes.find((q) => q.recommended === 1)
  const lineItems = parseLineItems(request.line_items)

  const poData = {
    po_number: `PO-${id.replace("REQ-", "")}`,
    vendor_name: recommended?.vendor_name || "TBD",
    items: lineItems.map((item) => ({ description: item.description, quantity: item.quantity, unit_price: item.unit_price, total: item.quantity * item.unit_price })),
    subtotal: request.estimated_total,
    tax: Math.round(request.estimated_total * 0.08 * 100) / 100,
    total: request.estimated_total + Math.round(request.estimated_total * 0.08 * 100) / 100,
    terms: "Payment due within 30 days of delivery.",
    delivery_date: new Date(Date.now() + (recommended?.delivery_days || 30) * 86400000).toISOString().split("T")[0],
    request_id: request.id,
    department: request.department,
    requested_by: request.requested_by,
  }

  const pdfStream = await ReactPDF.renderToStream(React.createElement(PurchaseOrderDocument, { data: poData }))
  const chunks: Buffer[] = []
  for await (const chunk of pdfStream) chunks.push(Buffer.from(chunk))

  return new NextResponse(Buffer.concat(chunks), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${poData.po_number}-preview.pdf"` },
  })
}
