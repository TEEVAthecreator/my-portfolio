import { useSyncExternalStore } from 'react'

const query = '(min-width: 768px)'
const subscribe = (cb: () => void) => {
  const m = matchMedia(query)
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}

/** Desktop layout (side panels) vs phone layout (bottom sheets). Same breakpoint as the camera framing. */
export const useIsWide = () => useSyncExternalStore(subscribe, () => matchMedia(query).matches)
