// The window manager: a few pure functions over a list of windows, used through useReducer.

export type Win = { id: string; z: number; min: boolean; max: boolean; slot: number }
export type WM = { wins: Win[]; top: number; slots: number }

export const EMPTY: WM = { wins: [], top: 0, slots: 0 }

export type Action =
  | { type: 'open'; id: string }
  | { type: 'close'; id: string }
  | { type: 'focus'; id: string }
  | { type: 'minimize'; id: string }
  | { type: 'toggleMax'; id: string }
  | { type: 'taskbar'; id: string } // click on a taskbar button: restore or minimize
  | { type: 'closeAll' }

const patch = (wm: WM, id: string, f: (w: Win) => Partial<Win>): WM => ({
  ...wm,
  wins: wm.wins.map((w) => (w.id === id ? { ...w, ...f(w) } : w)),
})

export function reduce(wm: WM, a: Action): WM {
  switch (a.type) {
    case 'open': {
      const top = wm.top + 1
      if (wm.wins.some((w) => w.id === a.id)) return patch({ ...wm, top }, a.id, () => ({ z: top, min: false }))
      return { wins: [...wm.wins, { id: a.id, z: top, min: false, max: false, slot: wm.slots }], top, slots: wm.slots + 1 }
    }
    case 'close':
      return { ...wm, wins: wm.wins.filter((w) => w.id !== a.id) }
    case 'focus':
      return patch({ ...wm, top: wm.top + 1 }, a.id, () => ({ z: wm.top + 1, min: false }))
    case 'minimize':
      return patch(wm, a.id, () => ({ min: true }))
    case 'toggleMax':
      return patch({ ...wm, top: wm.top + 1 }, a.id, (w) => ({ max: !w.max, min: false, z: wm.top + 1 }))
    case 'taskbar': {
      const w = wm.wins.find((x) => x.id === a.id)
      if (!w) return wm
      return !w.min && active(wm) === a.id ? reduce(wm, { type: 'minimize', id: a.id }) : reduce(wm, { type: 'focus', id: a.id })
    }
    case 'closeAll':
      return { ...wm, wins: [] }
  }
}

/** The window on top, if any is showing. */
export const active = (wm: WM) => wm.wins.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0]?.id ?? null
