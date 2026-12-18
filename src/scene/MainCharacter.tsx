import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { InteractiveObject } from './InteractiveObject'
import { M } from './materials'
import { SculptedHead } from './Head'
import { useRoom, VIEWS } from './views'

// Built from primitives so it can be swapped for a scanned/sculpted GLB later:
// replace <StylizedTeva /> below with the loaded model and keep the wrapper.
export function MainCharacter() {
  return (
    <InteractiveObject section="about" label="About TEVA">
      <StylizedTeva />
    </InteractiveObject>
  )
}

type V = [number, number, number]
const Y = new THREE.Vector3(0, 1, 0)
const unitCylinder = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true)
const sphere = new THREE.SphereGeometry(1, 24, 16)

function place(mesh: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, ra: number, rb = ra) {
  const d = b.clone().sub(a)
  mesh.position.copy(a).addScaledVector(d, 0.5)
  mesh.quaternion.setFromUnitVectors(Y, d.normalize())
  mesh.scale.set(1, a.distanceTo(b), 1)
  const geo = (mesh as THREE.Mesh).geometry as THREE.CylinderGeometry
  if (geo.parameters.radiusTop !== rb || geo.parameters.radiusBottom !== ra) (mesh as THREE.Mesh).geometry = new THREE.CylinderGeometry(rb, ra, 1, 18, 1, true)
}

/** A tube between two fixed points, capped with spheres so joints look solid. */
function Segment({ a, b, r, r2 = r, mat }: { a: V; b: V; r: number; r2?: number; mat: THREE.Material }) {
  const ref = useRef<THREE.Mesh>(null)
  useLayoutEffect(() => place(ref.current!, new THREE.Vector3(...a), new THREE.Vector3(...b), r, r2), [a, b, r, r2])
  return (
    <>
      <mesh ref={ref} geometry={unitCylinder} material={mat} />
      <mesh position={a} scale={r} geometry={sphere} material={mat} />
      <mesh position={b} scale={r2} geometry={sphere} material={mat} />
    </>
  )
}

const POSE = {
  shoulderL: new THREE.Vector3(0.235, 0.6, -0.1),
  shoulderR: new THREE.Vector3(-0.235, 0.6, -0.1),
  elbowL: new THREE.Vector3(0.28, 0.36, 0.12),
  rest: { elbow: new THREE.Vector3(-0.3, 0.3, -0.02), wrist: new THREE.Vector3(-0.31, 0.25, 0.26) },
  wave: { elbow: new THREE.Vector3(-0.43, 0.6, 0.02), wrist: new THREE.Vector3(-0.47, 0.9, 0.06) },
}
const CHIN = new THREE.Vector3(0, -0.168, 0.075) // under the beard, in head space

function Arm({ armRef, watch = false }: { armRef: React.RefObject<THREE.Mesh[]>; watch?: boolean }) {
  const set = (i: number) => (m: THREE.Mesh | null) => {
    if (m) armRef.current[i] = m
  }
  return (
    <>
      <mesh ref={set(0)} geometry={unitCylinder} material={M.jacket} />
      <mesh ref={set(1)} geometry={sphere} material={M.jacket} scale={0.066} />
      <mesh ref={set(2)} geometry={unitCylinder} material={M.jacket} />
      <mesh ref={set(3)} geometry={sphere} material={M.skin} scale={[0.042, 0.058, 0.027]} />
      <mesh ref={set(4)} geometry={sphere} material={watch ? M.watch : M.hood} />
    </>
  )
}

function StylizedTeva() {
  const room = useRoom()
  const root = useRef<THREE.Group>(null)
  const torso = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const eyes = useRef<THREE.Group>(null)
  const armL = useRef<THREE.Mesh[]>([])
  const armR = useRef<THREE.Mesh[]>([])
  const state = useMemo(
    () => ({
      elbowR: POSE.rest.elbow.clone(),
      wristR: POSE.rest.wrist.clone(),
      wristL: new THREE.Vector3(0.1, 0.6, 0.06),
      nextBlink: 2,
      waveUntil: 0,
      lastOpen: null as string | null,
    }),
    [],
  )
  const tmp = useMemo(() => ({ target: new THREE.Vector3(), chin: new THREE.Vector3(), v: new THREE.Vector3() }), [])


  useFrame(({ clock, camera, pointer }, dt) => {
    const t = clock.elapsedTime
    const g = root.current!
    // breathing
    const b = Math.sin(t * 1.5)
    torso.current!.scale.set(1 + b * 0.006, 1 + b * 0.01, 1 + b * 0.008)

    // where to look: the open object, the hovered object, or the visitor
    const focus = room.open && room.open !== 'about' ? room.open : room.hovered && room.hovered !== 'about' ? room.hovered : null
    if (focus) tmp.target.set(...VIEWS[focus].anchor)
    else {
      tmp.target.copy(camera.position)
      tmp.v.set(pointer.x * 1.6, pointer.y * 0.9, 0).applyQuaternion(camera.quaternion)
      tmp.target.add(tmp.v)
    }
    const h = head.current!
    const local = h.parent!.worldToLocal(tmp.target.clone()).sub(h.position)
    const yaw = THREE.MathUtils.clamp(Math.atan2(local.x, local.z), -0.85, 0.85)
    const pitch = THREE.MathUtils.clamp(-Math.atan2(local.y, Math.hypot(local.x, local.z)), -0.4, 0.35)
    const hoveredMe = room.hovered === 'about' && !room.open
    h.rotation.y = THREE.MathUtils.damp(h.rotation.y, yaw * 0.8, 4, dt)
    h.rotation.x = THREE.MathUtils.damp(h.rotation.x, pitch * 0.7 + 0.06, 4, dt)
    h.rotation.z = THREE.MathUtils.damp(h.rotation.z, hoveredMe ? -0.1 : 0.03, 4, dt)

    // blink
    if (t > state.nextBlink) state.nextBlink = t + 2.5 + Math.random() * 3
    const closing = t > state.nextBlink - 0.14
    eyes.current!.scale.y = THREE.MathUtils.damp(eyes.current!.scale.y, closing ? 0.12 : 1, 30, dt)

    // wave when someone opens "about"
    if (room.open !== state.lastOpen) {
      if (room.open === 'about') state.waveUntil = t + 2.6
      state.lastOpen = room.open
    }
    const waving = t < state.waveUntil
    const pose = waving ? POSE.wave : POSE.rest
    state.elbowR.x = THREE.MathUtils.damp(state.elbowR.x, pose.elbow.x, 6, dt)
    state.elbowR.y = THREE.MathUtils.damp(state.elbowR.y, pose.elbow.y, 6, dt)
    state.elbowR.z = THREE.MathUtils.damp(state.elbowR.z, pose.elbow.z, 6, dt)
    const wx = pose.wrist.x + (waving ? Math.sin(t * 9) * 0.06 : 0)
    state.wristR.x = THREE.MathUtils.damp(state.wristR.x, wx, 8, dt)
    state.wristR.y = THREE.MathUtils.damp(state.wristR.y, pose.wrist.y, 6, dt)
    state.wristR.z = THREE.MathUtils.damp(state.wristR.z, pose.wrist.z, 6, dt)

    // left fist stays under the chin wherever the head turns
    h.updateMatrixWorld()
    tmp.chin.copy(CHIN)
    h.localToWorld(tmp.chin)
    g.worldToLocal(tmp.chin)
    state.wristL.copy(tmp.chin).add(tmp.v.set(0.03, -0.05, 0.0))

    pose3(armL.current, POSE.shoulderL, POSE.elbowL, state.wristL, tmp.chin.clone().add(tmp.v.set(0.012, -0.012, 0.004)))
    const handR = state.wristR.clone().add(tmp.v.copy(state.wristR).sub(state.elbowR).normalize().multiplyScalar(0.06))
    pose3(armR.current, POSE.shoulderR, state.elbowR, state.wristR, handR)
  })

  return (
    <group ref={root}>
      {/* legs: wide light-wash jeans */}
      <mesh position={[0, 0.09, -0.02]} material={M.denim} scale={[0.22, 0.1, 0.18]} geometry={sphere} />
      <Segment a={[0.1, 0.09, 0]} b={[0.16, 0.1, 0.42]} r={0.095} r2={0.088} mat={M.denim} />
      <Segment a={[-0.1, 0.09, 0]} b={[-0.17, 0.1, 0.42]} r={0.095} r2={0.088} mat={M.denim} />
      <Segment a={[0.16, 0.1, 0.42]} b={[0.19, -0.37, 0.47]} r={0.082} r2={0.1} mat={M.denim} />
      <Segment a={[-0.17, 0.1, 0.42]} b={[-0.2, -0.37, 0.47]} r={0.082} r2={0.1} mat={M.denim} />
      <Sneaker x={0.19} />
      <Sneaker x={-0.2} />

      {/* torso: puffy black racing jacket */}
      <group ref={torso} position={[0, 0.08, -0.06]}>
        <group rotation={[-0.14, 0, 0]}>
          <RoundedBox args={[0.46, 0.5, 0.29]} radius={0.12} smoothness={4} position={[0, 0.26, 0]} material={M.jacket} />
          <RoundedBox args={[0.54, 0.2, 0.31]} radius={0.09} smoothness={4} position={[0, 0.46, -0.01]} material={M.jacket} />
          <RoundedBox args={[0.47, 0.06, 0.3]} radius={0.03} position={[0, 0.03, 0]} material={M.hood} />
          {/* zipper and piping */}
          <mesh position={[0, 0.3, 0.147]} scale={[0.008, 0.48, 0.006]}>
            <boxGeometry />
            <meshStandardMaterial color="#9a9a9a" metalness={0.9} roughness={0.3} />
          </mesh>
          <Segment a={[0.07, 0.56, 0.14]} b={[0.25, 0.44, 0.13]} r={0.006} mat={M.piping} />
          <Segment a={[-0.07, 0.56, 0.14]} b={[-0.25, 0.44, 0.13]} r={0.006} mat={M.piping} />
          <Segment a={[0.25, 0.44, 0.13]} b={[0.24, 0.1, 0.13]} r={0.006} mat={M.piping} />
          <Segment a={[-0.25, 0.44, 0.13]} b={[-0.24, 0.1, 0.13]} r={0.006} mat={M.piping} />
          <mesh position={[0.12, 0.36, 0.148]} material={M.patch}>
            <planeGeometry args={[0.12, 0.045]} />
          </mesh>
          {/* hood bunched behind the neck, high collar */}
          <mesh position={[0, 0.56, -0.12]} rotation={[1.2, 0, 0]} material={M.hood}>
            <torusGeometry args={[0.1, 0.045, 10, 24]} />
          </mesh>
          <mesh position={[0, 0.58, -0.2]} scale={[0.15, 0.11, 0.08]} geometry={sphere} material={M.hood} />
          <mesh position={[0, 0.6, -0.04]} material={M.jacket}>
            <cylinderGeometry args={[0.085, 0.1, 0.08, 20, 1, true]} />
          </mesh>
          <mesh position={[0, 0.66, -0.04]} material={M.skin}>
            <cylinderGeometry args={[0.055, 0.058, 0.12, 16]} />
          </mesh>
        </group>
      </group>

      <Arm armRef={armL} watch />
      <Arm armRef={armR} />

      {/* head: sculpted and painted, see Head.tsx */}
      <group ref={head} position={[0, 0.86, -0.1]} scale={1.06}>
        <SculptedHead ref={eyes} skin={M.skin} />
      </group>
    </group>
  )
}

function pose3(meshes: THREE.Mesh[], shoulder: THREE.Vector3, elbow: THREE.Vector3, wrist: THREE.Vector3, hand: THREE.Vector3) {
  const [upper, elbowBall, fore, handMesh, cuff] = meshes
  if (!upper) return
  place(upper, shoulder, elbow, 0.07, 0.062)
  elbowBall.position.copy(elbow)
  place(fore, elbow, wrist, 0.062, 0.054)
  handMesh.position.copy(hand)
  handMesh.quaternion.copy(fore.quaternion)
  cuff.position.copy(wrist)
  cuff.quaternion.copy(fore.quaternion)
  cuff.scale.set(0.058, 0.018, 0.058)
}

function Sneaker({ x }: { x: number }) {
  return (
    <group position={[x, -0.43, 0.52]}>
      <RoundedBox args={[0.11, 0.075, 0.27]} radius={0.035} position={[0, 0.02, 0]} material={M.sneaker} />
      <RoundedBox args={[0.12, 0.035, 0.285]} radius={0.015} position={[0, -0.025, 0]} material={M.sole} />
      <mesh position={[x > 0 ? 0.057 : -0.057, 0.02, -0.02]} rotation={[0, Math.PI / 2, 0]} material={M.sneakerAccent}>
        <planeGeometry args={[0.16, 0.035]} />
      </mesh>
    </group>
  )
}
