import { useSyncExternalStore } from 'react'

const query = '(min-width: 768px)'
const subscribe = (cb: () => void) => {
  const m = matchMedia(query)
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}

/** Desktop layout (draggable windows) vs phone layout (full-screen windows). */
export const useIsWide = () => useSyncExternalStore(subscribe, () => matchMedia(query).matches)
