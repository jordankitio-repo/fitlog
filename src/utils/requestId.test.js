import { describe, it, expect } from 'vitest'
import { newRequestId } from './requestId'

const V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

describe('newRequestId', () => {
  it('is a v4 UUID', () => {
    expect(newRequestId()).toMatch(V4)
  })

  it('still works where randomUUID is missing (http pages)', () => {
    const original = crypto.randomUUID
    Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true })
    try {
      const a = newRequestId()
      expect(a).toMatch(V4)
      expect(newRequestId()).not.toBe(a)
    } finally {
      Object.defineProperty(crypto, 'randomUUID', { value: original, configurable: true })
    }
  })
})
