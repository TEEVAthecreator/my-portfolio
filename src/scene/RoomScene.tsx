import { useLayoutEffect, useRef } from 'react'
import { Environment, Lightformer, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { MainCharacter } from './MainCharacter'
import { M } from './materials'
import * as T from './materials'
import {
  AchievementsDrawer,
  B,
  Bookshelf,
  Collectibles,
  Computer,
  Credenza,
  Desk,
  DeskChair,
  DeskClutter,
  DeskLamp,
  Door,
  ExperienceFrames,
  Lounge,
  Phone,
  Plant,
  Poster,
  Window,
} from './props'
import { CHAIR, useRoom, VIEWS } from './views'
import { useFrame } from '@react-three/fiber'

const H = 3.4

function Shell() {
  return (
    <group>
      {/* diorama base + floor */}
      <B p={[-0.1, -0.18, -0.1]} s={[9.24, 0.36, 7.24]} m={M.base} />
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.floor}>
        <planeGeometry args={[9, 7]} />
      </mesh>
      {/* back wall, with a doorway at x 2.4..3.4 */}
      <B p={[-1.15, H / 2, -3.6]} s={[7.1, H, 0.2]} m={M.wall} />
      <B p={[3.95, H / 2, -3.6]} s={[1.1, H, 0.2]} m={M.wall} />
      <B p={[2.9, 2.8, -3.6]} s={[1.0, 1.2, 0.2]} m={M.wall} />
      {/* left wall, with a window opening at z 0.7..2.1, y 1.05..2.45 */}
      <B p={[-4.6, H / 2, -1.5]} s={[0.2, H, 4.4]} m={M.wall} />
      <B p={[-4.6, H / 2, 2.8]} s={[0.2, H, 1.4]} m={M.wall} />
      <B p={[-4.6, 0.525, 1.4]} s={[0.2, 1.05, 1.4]} m={M.wall} />
      <B p={[-4.6, 2.925, 1.4]} s={[0.2, 0.95, 1.4]} m={M.wall} />
      {/* walnut caps on the cut wall tops */}
      <B p={[-0.1, H + 0.02, -3.6]} s={[9.24, 0.04, 0.24]} m={M.walnut} />
      <B p={[-4.6, H + 0.02, -0.1]} s={[0.24, 0.04, 7.24]} m={M.walnut} />
      <Wainscot />
    </group>
  )
}

function Wainscot() {
  const backRuns: [number, number][] = [
    [-4.5, 2.32],
    [3.48, 4.5],
  ]
  return (
    <group>
      {backRuns.map(([a, b]) => {
        const w = b - a
        const cx = (a + b) / 2
        return (
          <group key={a}>
            <B p={[cx, 0.5, -3.49]} s={[w, 1.0, 0.02]} m={M.walnutDark} />
            <B p={[cx, 1.0, -3.47]} s={[w, 0.05, 0.05]} m={M.walnut} />
            <B p={[cx, 0.06, -3.47]} s={[w, 0.12, 0.04]} m={M.walnut} />
            {Array.from({ length: Math.floor(w / 0.55) }, (_, i) => (
              <B key={i} p={[a + 0.28 + i * 0.55, 0.53, -3.475]} s={[0.025, 0.86, 0.015]} m={M.walnut} />
            ))}
          </group>
        )
      })}
      <B p={[-4.49, 0.5, -0.1]} s={[0.02, 1.0, 7.0]} m={M.walnutDark} />
      <B p={[-4.47, 1.0, -0.1]} s={[0.05, 0.05, 7.0]} m={M.walnut} />
      <B p={[-4.47, 0.06, -0.1]} s={[0.04, 0.12, 7.0]} m={M.walnut} />
      {Array.from({ length: 12 }, (_, i) => (
        <B key={i} p={[-4.475, 0.53, -3.2 + i * 0.55]} s={[0.015, 0.86, 0.025]} m={M.walnut} />
      ))}
    </group>
  )
}

function Lights({ shadows }: { shadows: boolean }) {
  const moon = useRef<THREE.DirectionalLight>(null)
  const hero = useRef<THREE.SpotLight>(null)
  useLayoutEffect(() => {
    // light targets live outside the scene graph, so their matrices are updated by hand
    moon.current!.target.position.set(-1.5, 0, 0.6)
    moon.current!.target.updateMatrixWorld()
    hero.current!.target.position.set(-0.2, 0.9, -1.8)
    hero.current!.target.updateMatrixWorld()
  }, [])
  return (
    <>
      <hemisphereLight args={['#8a98b8', '#5a3a24', 1.35]} />
      <ambientLight color="#ffcf9a" intensity={0.35} />
      <pointLight position={[0.6, 3.1, -0.4]} color="#ffc27e" intensity={5} distance={10} decay={1.1} />
      {/* moonlight through the window */}
      <directionalLight
        ref={moon}
        position={[-9, 4.4, 2.2]}
        color="#b9c8ee"
        intensity={4}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={25}
      />
      {/* warm bounce standing in for global illumination, plus a soft key on TEVA */}
      <directionalLight position={[6, 7, 6]} color="#ffc48a" intensity={1.3} />
      <spotLight ref={hero} position={[1.6, 3.4, 0.6]} angle={0.42} penumbra={1} color="#ffcf9a" intensity={9} distance={7} decay={1.4} />
      <Environment resolution={64} frames={1} environmentIntensity={0.45}>
        <Lightformer form="rect" intensity={2} color="#ffbf80" position={[3, 3, 4]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#9fb4d8" position={[-6, 2, 1]} rotation-y={Math.PI / 2} scale={[3, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#ffd2a0" position={[0, 5, -2]} scale={2} />
      </Environment>
    </>
  )
}

/** A warm light that drifts to whatever the visitor points at, so the object glows in-world. */
function HoverLight() {
  const room = useRoom()
  const ref = useRef<THREE.PointLight>(null)
  const target = useRef(new THREE.Vector3())
  useFrame(({ camera }, dt) => {
    const l = ref.current!
    const on = room.hovered && room.hovered !== room.open && room.interactive
    if (on) {
      // sit between the object and the camera so the lit side faces the visitor
      target.current.set(...VIEWS[room.hovered!].anchor).lerp(camera.position, 0.12)
      l.position.lerp(target.current, l.intensity < 0.2 ? 1 : 1 - Math.exp(-12 * dt))
    }
    l.intensity = THREE.MathUtils.damp(l.intensity, on ? 2.4 : 0, 9, dt)
  })
  return <pointLight ref={ref} color="#ffc27a" intensity={0} distance={2.2} decay={1.6} />
}

export function RoomScene({ quality }: { quality: 'high' | 'low' }) {
  const root = useRef<THREE.Group>(null)
  // Everything casts and receives; the shadow map is baked once, so this is cheap.
  useLayoutEffect(() => {
    root.current!.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const basic = (o as THREE.Mesh).material instanceof THREE.MeshBasicMaterial
        o.castShadow = !basic
        o.receiveShadow = !basic
      }
    })
  })

  return (
    <group ref={root}>
      <Lights shadows />
      <HoverLight />
      <Shell />
      <Window />
      <Desk />
      <AchievementsDrawer />
      <Computer />
      <Phone />
      <DeskLamp />
      <DeskClutter />
      <Credenza />
      <Bookshelf />
      <Collectibles />
      <ExperienceFrames />
      <Poster p={[-2.85, 1.78, -3.49]} size={[0.6, 0.8]} tex={T.posterGameOn} />
      <Poster p={[1.2, 1.85, -3.49]} size={[0.7, 0.95]} tex={T.posterMotto} />
      <Poster p={[-4.48, 1.75, 0.08]} size={[0.42, 0.56]} tex={T.posterMoon} r={[0, Math.PI / 2, 0]} />
      <mesh position={[2.12, 1.45, -3.485]} material={M.print(T.plaqueTex, 0.3)}>
        <planeGeometry args={[0.22, 0.083]} />
      </mesh>
      <Door />
      <Lounge />
      <Plant p={[-4.0, 0, -3.1]} scale={1.25} />
      <Plant p={[4.0, 0, 1.4]} scale={1.0} />
      {/* brass footer plate on the front edge of the base */}
      <mesh position={[0.3, -0.18, 3.523]} material={M.print(T.basePlateTex, 0.3)}>
        <planeGeometry args={[2.4, 0.22]} />
      </mesh>

      <group position={CHAIR.position} rotation={[0, CHAIR.rotation, 0]}>
        <DeskChair>
          <MainCharacter />
        </DeskChair>
      </group>

      {quality === 'high' && (
        <>
          <Sparkles count={40} scale={[2.6, 1.8, 1.6]} position={[-3.1, 1.2, 1.0]} size={1.6} speed={0.18} opacity={0.45} color="#d8e2f5" />
          <Sparkles count={18} scale={[1.2, 0.8, 1]} position={[-1.4, 1.2, -2.8]} size={1.4} speed={0.15} opacity={0.5} color="#ffc98a" />
        </>
      )}
    </group>
  )
}
