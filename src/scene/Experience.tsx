import { Suspense, useEffect, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { BakeShadows, PerformanceMonitor, useProgress } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import type { Section } from '../content'
import { CameraController } from './CameraController'
import { RoomScene } from './RoomScene'
import { RoomContext, VIEWS, type RoomState } from './views'

export type ExperienceProps = {
  phase: 'loading' | 'intro' | 'room'
  open: Section | null
  detail?: string
  entry: 'fly' | 'cut'
  reducedMotion: boolean
  onSelect: (s: Section, detail?: string) => void
  onReady: () => void
  onProgress: (p: number) => void
}

function detectQuality(): 'high' | 'low' {
  const coarse = matchMedia('(pointer: coarse)').matches
  const small = Math.min(innerWidth, innerHeight) < 600
  const weakCpu = (navigator.hardwareConcurrency ?? 8) <= 4
  return coarse || small || weakCpu ? 'low' : 'high'
}

/** Tells the app the room has actually been drawn once. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const [done, setDone] = useState(false)
  useFrame(() => {
    if (!done) {
      setDone(true)
      onReady()
    }
  })
  return null
}

function Progress({ onProgress }: { onProgress: (p: number) => void }) {
  const { progress } = useProgress()
  useEffect(() => onProgress(progress), [progress, onProgress])
  return null
}

export default function Experience(props: ExperienceProps) {
  const [quality, setQuality] = useState(detectQuality)
  const [dpr, setDpr] = useState(quality === 'high' ? 1.75 : 1.25)
  const [hovered, setHovered] = useState<Section | null>(null)
  const interactive = props.phase === 'room'

  const room: RoomState = useMemo(
    () => ({
      open: props.open,
      detail: props.detail,
      hovered,
      setHovered,
      select: props.onSelect,
      interactive,
    }),
    [props.open, props.detail, hovered, props.onSelect, interactive, quality],
  )

  return (
    <Canvas
      shadows="percentage"
      dpr={dpr}
      camera={{ position: VIEWS.intro.camera, fov: 32, near: 0.05, far: 80 }}
      gl={{ antialias: quality === 'low', powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.25
      }}
      className="!fixed inset-0"
      aria-label="Teva's studio, a 3D room. Use the buttons at the bottom to visit each object."
    >
      <color attach="background" args={['#12151c']} />
      <fog attach="fog" args={['#12151c', 18, 42]} />
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1)
          setQuality('low')
        }}
      />
      <Progress onProgress={props.onProgress} />
      <RoomContext.Provider value={room}>
        <Suspense fallback={null}>
          <RoomScene quality={quality} />
            {quality === 'high' && (
              <EffectComposer multisampling={0} enableNormalPass={false}>
                <N8AO aoRadius={0.6} intensity={2.2} distanceFalloff={0.6} halfRes />
                <Bloom mipmapBlur luminanceThreshold={1} intensity={0.55} radius={0.7} />
                <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
                <Vignette offset={0.25} darkness={0.6} />
                <SMAA />
              </EffectComposer>
            )}
          <BakeShadows />
          <FirstFrame onReady={props.onReady} />
        </Suspense>
        <CameraController phase={props.phase === 'room' ? 'room' : 'intro'} open={props.open} entry={props.entry} reducedMotion={props.reducedMotion} />
      </RoomContext.Provider>
    </Canvas>
  )
}
