import { z } from "zod"

export const PolicyCheckSchema = z.object({
  compliant: z.boolean(),
  violations: z.array(z.string()),
  recommendations: z.array(z.string()),
  estimated_total: z.number(),
  summary: z.string(),
})

export const VendorMatchSchema = z.object({
  category: z.string(),
  matched_vendors: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      reason: z.string(),
    })
  ),
  summary: z.string(),
})

export const RfqSchema = z.object({
  rfq_id: z.string(),
  subject: z.string(),
  body: z.string(),
  vendors_notified: z.array(z.string()),
  deadline: z.string(),
})

export const QuoteEvaluationSchema = z.object({
  evaluations: z.array(
    z.object({
      vendor_id: z.string(),
      score: z.number(),
      breakdown: z.object({
        price: z.number(),
        delivery: z.number(),
        warranty: z.number(),
        reliability: z.number(),
      }),
      strengths: z.array(z.string()),
      weaknesses: z.array(z.string()),
    })
  ),
  recommended_vendor_id: z.string(),
  recommendation_reason: z.string(),
  summary: z.string(),
})

export const PoSchema = z.object({
  po_number: z.string(),
  items: z.array(
    z.object({
      description: z.string(),
      quantity: z.number(),
      unit_price: z.number(),
      total: z.number(),
    })
  ),
  subtotal: z.number(),
  tax: z.number(),
  total: z.number(),
  terms: z.string(),
  delivery_date: z.string(),
})

export const SimulatedQuoteSchema = z.object({
  quotes: z.array(
    z.object({
      vendor_id: z.string(),
      unit_price: z.number(),
      delivery_days: z.number(),
      warranty: z.string(),
      notes: z.string(),
      reasoning: z.string(),
    })
  ),
})

export const AgentDecisionSchema = z.object({
  step: z.string(),
  tool: z.string(),
  reasoning: z.string(),
  result: z.string(),
})

export type PolicyCheck = z.infer<typeof PolicyCheckSchema>
export type VendorMatch = z.infer<typeof VendorMatchSchema>
export type Rfq = z.infer<typeof RfqSchema>
export type QuoteEvaluation = z.infer<typeof QuoteEvaluationSchema>
export type Po = z.infer<typeof PoSchema>
export type SimulatedQuote = z.infer<typeof SimulatedQuoteSchema>
