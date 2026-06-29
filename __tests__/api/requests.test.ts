import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getSupabaseAdmin } from '@/lib/supabase'

describe('Request CRUD (mocked Supabase)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('getSupabaseAdmin returns an object with from method', () => {
    const db = getSupabaseAdmin()
    expect(db).toHaveProperty('from')
    expect(typeof db.from).toBe('function')
  })

  it('from() returns a query builder with chainable methods', () => {
    const db = getSupabaseAdmin()
    const query = db.from('requests')
    expect(query).toHaveProperty('select')
    expect(query).toHaveProperty('insert')
    expect(query).toHaveProperty('update')
    expect(query).toHaveProperty('delete')
    expect(query).toHaveProperty('eq')
    expect(query).toHaveProperty('single')
  })

  it('query builder supports chaining select then eq', () => {
    const db = getSupabaseAdmin()
    const chain = db.from('requests').select('*').eq('id', '1')
    expect(chain).toBeDefined()
  })

  it('query builder supports chaining insert', () => {
    const db = getSupabaseAdmin()
    const chain = db.from('requests').insert({ title: 'Test' })
    expect(chain).toBeDefined()
  })

  it('single() returns a promise with data and error', async () => {
    const db = getSupabaseAdmin()
    const result = await db.from('requests').select('*').single()
    expect(result).toHaveProperty('data')
    expect(result).toHaveProperty('error')
  })
})
