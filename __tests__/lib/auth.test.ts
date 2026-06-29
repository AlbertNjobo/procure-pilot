import { describe, it, expect } from 'vitest'
import {
  Role,
  canApprove,
  canRunAgent,
  canCreateRequest,
  canDownloadPO,
  canManageSettings,
} from '@/lib/auth'

const roles: Role[] = ['admin', 'requester', 'manager', 'finance']

describe('canApprove', () => {
  it('allows admin, manager, finance', () => {
    expect(canApprove('admin')).toBe(true)
    expect(canApprove('manager')).toBe(true)
    expect(canApprove('finance')).toBe(true)
  })

  it('denies requester', () => {
    expect(canApprove('requester')).toBe(false)
  })
})

describe('canRunAgent', () => {
  it('allows admin, manager, finance', () => {
    expect(canRunAgent('admin')).toBe(true)
    expect(canRunAgent('manager')).toBe(true)
    expect(canRunAgent('finance')).toBe(true)
  })

  it('denies requester', () => {
    expect(canRunAgent('requester')).toBe(false)
  })
})

describe('canCreateRequest', () => {
  it('allows admin, requester, manager', () => {
    expect(canCreateRequest('admin')).toBe(true)
    expect(canCreateRequest('requester')).toBe(true)
    expect(canCreateRequest('manager')).toBe(true)
  })

  it('denies finance', () => {
    expect(canCreateRequest('finance')).toBe(false)
  })
})

describe('canDownloadPO', () => {
  it('allows admin, finance, manager', () => {
    expect(canDownloadPO('admin')).toBe(true)
    expect(canDownloadPO('finance')).toBe(true)
    expect(canDownloadPO('manager')).toBe(true)
  })

  it('denies requester', () => {
    expect(canDownloadPO('requester')).toBe(false)
  })
})

describe('canManageSettings', () => {
  it('allows admin, manager, finance', () => {
    expect(canManageSettings('admin')).toBe(true)
    expect(canManageSettings('manager')).toBe(true)
    expect(canManageSettings('finance')).toBe(true)
  })

  it('denies requester', () => {
    expect(canManageSettings('requester')).toBe(false)
  })
})
