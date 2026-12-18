import { createContext, useContext, useState, type ReactNode } from 'react'
import { Html, useCursor } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import type { Section } from '../content'
import { useRoom, VIEWS } from './views'

const InteractionContext = createContext({ hover: false, active: false })
// Props read this to animate themselves: a drawer slides, a door swings.
export const useInteraction = () => useContext(InteractionContext)

type Props = {
  section: Section
  detail?: string
  label: string
  labelAt?: [number, number, number]
  children: ReactNode
}

export function InteractiveObject({ section, detail, label, labelAt, children }: Props) {
  const room = useRoom()
  const [hover, setHover] = useState(false)
  const active = room.open === section && (!detail || room.detail === detail)
  const live = hover && room.interactive
  useCursor(live)

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHover(true)
    room.setHovered(section)
  }
  const out = () => {
    setHover(false)
    room.setHovered(null)
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (!room.interactive || e.delta > 6) return // a drag to look around, not a click
    room.select(section, detail)
  }

  return (
    <group onPointerOver={over} onPointerOut={out} onClick={click}>
      <InteractionContext.Provider value={{ hover: live, active }}>
        {children}
      </InteractionContext.Provider>
      {live && !room.open && (
        <Html position={labelAt ?? VIEWS[section].anchor} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="translate-y-[-150%] whitespace-nowrap rounded-full border border-cream/20 bg-[#151821]/85 px-3 py-1 text-[12px] font-medium text-cream shadow-lg backdrop-blur-sm">
            {label}
          </div>
        </Html>
      )}
    </group>
  )
}
