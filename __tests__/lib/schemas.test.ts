import { describe, it, expect } from 'vitest'
import {
  PolicyCheckSchema,
  VendorMatchSchema,
  RfqSchema,
  QuoteEvaluationSchema,
  PoSchema,
  SimulatedQuoteSchema,
  AgentDecisionSchema,
} from '@/lib/schemas'

describe('PolicyCheckSchema', () => {
  it('accepts valid data', () => {
    const data = {
      compliant: true,
      violations: [],
      recommendations: ['Consider bulk pricing'],
      estimated_total: 5000,
      summary: 'Request is compliant with procurement policy',
    }
    expect(() => PolicyCheckSchema.parse(data)).not.toThrow()
  })

  it('rejects missing required fields', () => {
    expect(() => PolicyCheckSchema.parse({})).toThrow()
  })
})

describe('VendorMatchSchema', () => {
  it('accepts valid data', () => {
    const data = {
      category: 'Office Supplies',
      matched_vendors: [
        { id: 'v1', name: 'Acme Corp', reason: 'Best price for office supplies' },
      ],
      summary: 'Found 1 matching vendor',
    }
    expect(() => VendorMatchSchema.parse(data)).not.toThrow()
  })

  it('rejects invalid vendor id', () => {
    const data = {
      category: 'Office Supplies',
      matched_vendors: [{ id: 123, name: 'Acme', reason: 'Good' }],
      summary: 'Found 1',
    }
    expect(() => VendorMatchSchema.parse(data)).toThrow()
  })
})

describe('RfqSchema', () => {
  it('accepts valid data', () => {
    const data = {
      rfq_id: 'RFQ-001',
      subject: 'Request for office chairs',
      body: 'We need 50 ergonomic chairs',
      vendors_notified: ['v1', 'v2'],
      deadline: '2025-12-31',
    }
    expect(() => RfqSchema.parse(data)).not.toThrow()
  })
})

describe('QuoteEvaluationSchema', () => {
  it('accepts valid data', () => {
    const data = {
      evaluations: [
        {
          vendor_id: 'v1',
          score: 85,
          breakdown: { price: 90, delivery: 80, warranty: 85, reliability: 85 },
          strengths: ['Competitive pricing'],
          weaknesses: ['Longer lead time'],
        },
      ],
      recommended_vendor_id: 'v1',
      recommendation_reason: 'Best overall value',
      summary: 'Vendor v1 recommended',
    }
    expect(() => QuoteEvaluationSchema.parse(data)).not.toThrow()
  })
})

describe('PoSchema', () => {
  it('accepts valid data', () => {
    const data = {
      po_number: 'PO-2025-001',
      items: [
        { description: 'Office chairs', quantity: 50, unit_price: 200, total: 10000 },
      ],
      subtotal: 10000,
      tax: 800,
      total: 10800,
      terms: 'Net 30',
      delivery_date: '2025-03-01',
    }
    expect(() => PoSchema.parse(data)).not.toThrow()
  })
})

describe('SimulatedQuoteSchema', () => {
  it('accepts valid data', () => {
    const data = {
      quotes: [
        {
          vendor_id: 'v1',
          unit_price: 185,
          delivery_days: 14,
          warranty: '2 years',
          notes: 'Bulk discount applied',
          reasoning: 'Competitive pricing with good terms',
        },
      ],
    }
    expect(() => SimulatedQuoteSchema.parse(data)).not.toThrow()
  })
})

describe('AgentDecisionSchema', () => {
  it('accepts valid data', () => {
    const data = {
      step: 'policy_check',
      tool: 'policy-checker',
      reasoning: 'Checking compliance with procurement policy',
      result: 'Compliant - no violations found',
    }
    expect(() => AgentDecisionSchema.parse(data)).not.toThrow()
  })
})
