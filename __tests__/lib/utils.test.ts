import { describe, it, expect } from 'vitest'
import { cn } from '@/lib/utils'
import { currency } from '@/lib/format'

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('handles conditional classes', () => {
    expect(cn('foo', false && 'bar')).toBe('foo')
    expect(cn('foo', true && 'bar')).toBe('foo bar')
  })

  it('deduplicates tailwind classes', () => {
    expect(cn('px-2 px-4')).toBe('px-4')
  })

  it('returns empty string for no args', () => {
    expect(cn()).toBe('')
  })
})

describe('currency', () => {
  it('formats whole numbers', () => {
    expect(currency(1200)).toBe('$1,200')
  })

  it('formats zero', () => {
    expect(currency(0)).toBe('$0')
  })

  it('formats large numbers', () => {
    expect(currency(1000000)).toBe('$1,000,000')
  })

  it('rounds to nearest dollar', () => {
    expect(currency(1234.56)).toBe('$1,235')
  })
})
