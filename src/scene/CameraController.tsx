import { useEffect, useRef } from 'react'
import { CameraControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Section } from '../content'
import { VIEWS } from './views'

type Props = { phase: 'intro' | 'room'; open: Section | null; entry: 'fly' | 'cut'; reducedMotion: boolean }

const up = new THREE.Vector3(0, 1, 0)

// Where to put the camera so the object sits in the part of the screen the panel leaves free.
function framing(view: { anchor: number[]; camera: number[] }, fov: number, aspect: number, panel: 'right' | 'bottom' | 'none') {
  const pos = new THREE.Vector3(...view.camera)
  const target = new THREE.Vector3(...view.anchor)
  const dir = target.clone().sub(pos)
  const dist = dir.length()
  const right = dir.clone().cross(up).normalize()
  const camUp = right.clone().cross(dir).normalize()
  const halfH = dist * Math.tan(THREE.MathUtils.degToRad(fov / 2))
  const shift =
    panel === 'right' ? right.multiplyScalar(halfH * aspect * 0.36) : panel === 'bottom' ? camUp.multiplyScalar(-halfH * 0.5) : new THREE.Vector3()
  // Narrow screens: step back so wide views still fit.
  const back = panel === 'none' && aspect < 1.2 ? dir.clone().multiplyScalar(-(1.2 / aspect - 1) * 0.55) : new THREE.Vector3()
  return [...pos.add(shift).add(back).toArray(), ...target.add(shift).toArray()] as const
}

export function CameraController({ phase, open, entry, reducedMotion }: Props) {
  const ref = useRef<CameraControls>(null)
  const entered = useRef(false)
  const { size, camera } = useThree()

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const aspect = size.width / size.height
    const wide = size.width >= 768
    const key = phase === 'intro' ? 'intro' : open ?? 'room'
    // The projects monitor and the secret terminal get a centred window, so no offset.
    const panel = !open || open === 'projects' || open === 'secret' ? 'none' : wide ? 'right' : 'bottom'
    let animate = !reducedMotion
    c.smoothTime = 0.7
    if (phase === 'room' && !entered.current) {
      entered.current = true
      animate &&= entry === 'fly'
      c.smoothTime = 1.5
    }
    c.setLookAt(...framing(VIEWS[key], (camera as THREE.PerspectiveCamera).fov, aspect, panel), animate)
  }, [phase, open, entry, reducedMotion, size.width, size.height, camera])

  // A slow orbit while the intro text is up.
  useFrame((_, dt) => {
    if (phase === 'intro' && ref.current && !reducedMotion) ref.current.azimuthAngle += dt * 0.025
  })

  return (
    <CameraControls
      ref={ref}
      makeDefault
      enabled={phase === 'room'}
      minPolarAngle={0.55}
      maxPolarAngle={1.66}
      minAzimuthAngle={-0.35}
      maxAzimuthAngle={Math.PI / 2 + 0.35}
      minDistance={0.6}
      maxDistance={phase === 'intro' ? 40 : 14}
      truckSpeed={0}
      dollySpeed={0.4}
      azimuthRotateSpeed={0.35}
      polarRotateSpeed={0.35}
      draggingSmoothTime={0.18}
    />
  )
}
