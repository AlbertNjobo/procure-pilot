import { generateText } from "ai"
import { qwen, QWEN_MODEL } from "@/lib/qwen"
import { z } from "zod"

const ParsedQuoteSchema = z.object({
  vendor_name: z.string().optional(),
  items: z.array(
    z.object({
      description: z.string(),
      quantity: z.number(),
      unit_price: z.number(),
      total: z.number().optional(),
    })
  ),
  subtotal: z.number().optional(),
  tax: z.number().optional(),
  total: z.number().optional(),
  delivery_days: z.number().optional(),
  warranty: z.string().optional(),
  payment_terms: z.string().optional(),
  notes: z.string().optional(),
})

export type ParsedQuote = z.infer<typeof ParsedQuoteSchema>

async function extractPdfText(buffer: Buffer): Promise<string> {
  const pdfParse = (await import("pdf-parse")).default
  const data = await pdfParse(buffer)
  return data.text
}

async function parseWithQwenVision(
  base64Data: string,
  mimeType: string
): Promise<ParsedQuote> {
  const { output } = await generateText({
    model: qwen("qwen3.6-plus"),
    system: `You are a document parser. Extract quote/invoice information from this document image.

Return structured data including:
- Vendor name (if visible)
- Line items with description, quantity, unit price
- Subtotal, tax, total
- Delivery timeline
- Warranty terms
- Payment terms
- Any other relevant notes

Be precise with numbers. If a field is not visible, omit it.`,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            image: `data:${mimeType};base64,${base64Data}`,
          },
          {
            type: "text",
            text: "Extract all quote/invoice data from this document. Return structured JSON.",
          },
        ],
      },
    ],
    output: ParsedQuoteSchema,
  })

  return output
}

async function parseWithQwenText(text: string): Promise<ParsedQuote> {
  const { output } = await generateText({
    model: qwen(QWEN_MODEL),
    system: `You are a document parser. Extract quote/invoice information from this text.

Return structured data including:
- Vendor name (if visible)
- Line items with description, quantity, unit price
- Subtotal, tax, total
- Delivery timeline
- Warranty terms
- Payment terms
- Any other relevant notes

Be precise with numbers. If a field is not visible, omit it.`,
    prompt: `Extract all quote/invoice data from this document text:

${text}`,
    output: ParsedQuoteSchema,
  })

  return output
}

export async function parseDocument(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<ParsedQuote> {
  const isPdf = mimeType === "application/pdf" || fileName.endsWith(".pdf")
  const isImage = mimeType.startsWith("image/")

  if (isPdf) {
    // Extract text from PDF, then parse with Qwen
    const text = await extractPdfText(buffer)
    if (text.trim().length > 50) {
      return parseWithQwenText(text)
    }
    // If PDF has little text (scanned), fall back to base64 approach
    // For now, return empty parsed quote
    return { items: [] }
  }

  if (isImage) {
    // Send image directly to Qwen Vision
    const base64Data = buffer.toString("base64")
    return parseWithQwenVision(base64Data, mimeType)
  }

  // For other file types, try text extraction
  const text = buffer.toString("utf-8")
  return parseWithQwenText(text)
}
