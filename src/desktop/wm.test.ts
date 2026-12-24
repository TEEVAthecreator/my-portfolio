import { expect, test } from 'vitest'
import { EMPTY, active, reduce, type Action } from './wm'

const run = (...actions: Action[]) => actions.reduce(reduce, EMPTY)

test('opening the same window twice keeps one and brings it to the front', () => {
  const wm = run({ type: 'open', id: 'about' }, { type: 'open', id: 'projects' }, { type: 'open', id: 'about' })
  expect(wm.wins.map((w) => w.id)).toEqual(['about', 'projects'])
  expect(active(wm)).toBe('about')
})

test('minimized windows are not active; the taskbar restores them and minimizes the active one', () => {
  let wm = run({ type: 'open', id: 'about' }, { type: 'open', id: 'cv' })
  wm = reduce(wm, { type: 'minimize', id: 'cv' })
  expect(active(wm)).toBe('about')
  wm = reduce(wm, { type: 'taskbar', id: 'cv' })
  expect(active(wm)).toBe('cv')
  wm = reduce(wm, { type: 'taskbar', id: 'cv' })
  expect(active(wm)).toBe('about')
})

test('close removes; each new window gets a new cascade slot', () => {
  let wm = run({ type: 'open', id: 'a' }, { type: 'open', id: 'b' })
  expect(wm.wins.map((w) => w.slot)).toEqual([0, 1])
  wm = reduce(wm, { type: 'close', id: 'a' })
  expect(wm.wins.map((w) => w.id)).toEqual(['b'])
  expect(active(reduce(wm, { type: 'closeAll' }))).toBeNull()
})
