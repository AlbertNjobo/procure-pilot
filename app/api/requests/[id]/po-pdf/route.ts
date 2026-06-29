import { NextRequest, NextResponse } from "next/server"
import ReactPDF from "@react-pdf/renderer"
import React from "react"
import { generateText } from "ai"
import { qwen, QWEN_MODEL } from "@/lib/qwen"
import { getRequest, getQuotesByRequest, updateRequestStatus, insertApproval, parseLineItems } from "@/lib/db"
import { PurchaseOrderDocument } from "@/components/pdf/purchase-order"
import { PoSchema } from "@/lib/schemas"

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const quotes = await getQuotesByRequest(id)
  const recommended = quotes.find((q) => q.recommended === 1)
  if (!recommended) return NextResponse.json({ error: "No recommended vendor" }, { status: 400 })

  const lineItems = parseLineItems(request.line_items)
  const { output } = await generateText({
    model: qwen(QWEN_MODEL),
    system: "Generate PO data. Tax 8%. Calculate totals.",
    prompt: `PO for: ${lineItems.map((i) => `${i.description} x${i.quantity} @ $${i.unit_price}`).join(", ")}. Vendor: ${recommended.vendor_name}.`,
    output: PoSchema,
  })

  const pdfStream = await ReactPDF.renderToStream(
    React.createElement(PurchaseOrderDocument, {
      data: { ...output, vendor_name: recommended.vendor_name, request_id: request.id, department: request.department, requested_by: request.requested_by },
    })
  )

  const chunks: Buffer[] = []
  for await (const chunk of pdfStream) chunks.push(Buffer.from(chunk))
  const pdfBuffer = Buffer.concat(chunks)

  await updateRequestStatus(id, "PO Issued")
  await insertApproval({ request_id: id, action: "po_generated", actor: "PO Agent", note: `PO ${output.po_number}` })

  return new NextResponse(pdfBuffer, {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${output.po_number}.pdf"` },
  })
}
