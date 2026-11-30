import { describe, expect, it } from 'vitest'
import { greet } from './greeting.ts'

describe('greet', () => {
  it('greets the person by name', () => {
    expect(greet('Sam')).toBe('Hello, Sam!')
  })

  it('removes spaces around the name', () => {
    expect(greet('  Sam  ')).toBe('Hello, Sam!')
  })

  it('uses "there" when the name is empty', () => {
    expect(greet('   ')).toBe('Hello, there!')
  })

  it('cuts a long name to 50 characters', () => {
    expect(greet('a'.repeat(80))).toBe(`Hello, ${'a'.repeat(50)}!`)
  })
})
