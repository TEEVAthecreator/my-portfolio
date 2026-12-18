import { createContext, useContext } from 'react'
import type { Section } from '../content'

type V3 = [number, number, number]

// Where the character sits; the about view and his look-at maths are built from it.
export const CHAIR = { position: [-0.15, 0, -1.75] as V3, rotation: 0.5 }

// anchor: the point the object label floats at and the camera aims at.
// camera: where the camera stands when that object is open.
export const VIEWS: Record<Section | 'room' | 'intro', { anchor: V3; camera: V3 }> = {
  intro: { anchor: [-0.3, 1.0, -0.6], camera: [13, 9.5, 17] },
  room: { anchor: [-0.6, 0.95, -0.6], camera: [8.0, 5.1, 11.5] },
  about: { anchor: [-0.2, 1.24, -1.8], camera: [0.78, 1.5, -0.35] },
  projects: { anchor: [-0.75, 1.17, -3.2], camera: [-0.62, 1.22, -1.95] },
  experience: { anchor: [-0.75, 2.15, -3.45], camera: [-0.5, 2.0, 0.35] },
  skills: { anchor: [-4.25, 1.2, -1.45], camera: [0.15, 1.8, -0.55] },
  achievements: { anchor: [0.5, 0.55, -2.65], camera: [1.55, 1.55, -1.05] },
  contact: { anchor: [0.38, 0.8, -2.86], camera: [0.95, 1.6, -1.8] },
  socials: { anchor: [2.9, 1.15, -3.45], camera: [1.65, 1.75, 0.3] },
  secret: { anchor: [-2.85, 0.95, -3.2], camera: [-2.4, 1.4, -1.55] },
}

export type RoomState = {
  open: Section | null
  detail?: string
  hovered: Section | null
  setHovered: (s: Section | null) => void
  select: (s: Section, detail?: string) => void
  interactive: boolean
}

export const RoomContext = createContext<RoomState>(null!)
export const useRoom = () => useContext(RoomContext)
