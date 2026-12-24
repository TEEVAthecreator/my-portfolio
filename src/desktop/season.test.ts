import { expect, test } from 'vitest'
import { isChristmas } from './season'

test('Christmas starts 1 December and ends after 7 January', () => {
  expect(isChristmas(new Date(2026, 10, 30, 23, 59))).toBe(false)
  expect(isChristmas(new Date(2026, 11, 1))).toBe(true)
  expect(isChristmas(new Date(2027, 0, 7, 23, 59))).toBe(true)
  expect(isChristmas(new Date(2027, 0, 8))).toBe(false)
})
