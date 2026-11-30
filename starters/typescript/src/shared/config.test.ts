import { describe, expect, it } from 'vitest'
import { readPort } from './config.ts'

describe('readPort', () => {
  it('uses 3000 when PORT is not set', () => {
    expect(readPort(undefined)).toBe(3000)
    expect(readPort('')).toBe(3000)
  })

  it('reads a valid port', () => {
    expect(readPort('8080')).toBe(8080)
  })

  it('rejects a value that is not a port', () => {
    expect(() => readPort('abc')).toThrow('PORT must be a whole number')
    expect(() => readPort('70000')).toThrow('PORT must be a whole number')
  })
})
