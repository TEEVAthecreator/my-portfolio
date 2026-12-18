import { expect, test } from 'vitest'
import { pushKey } from './secret'

const type = (text: string) => {
  let state = { buffer: '', matched: false }
  const hits: boolean[] = []
  for (const k of text) hits.push((state = pushKey(state.buffer, k)).matched)
  return hits
}

test('matches //teva at the end of any typing, case-insensitive', () => {
  expect(type('hello //teva').at(-1)).toBe(true)
  expect(type('//TEVA').at(-1)).toBe(true)
})

test('does not match partial or broken sequences', () => {
  expect(type('/teva').some(Boolean)).toBe(false)
  expect(type('//tev a').some(Boolean)).toBe(false)
})

test('ignores non-character keys', () => {
  expect(pushKey('//tev', 'Shift')).toEqual({ buffer: '//tev', matched: false })
})
