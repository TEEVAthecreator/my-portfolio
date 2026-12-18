import { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { experience, skillShelves } from '../content'
import { InteractiveObject, useInteraction } from './InteractiveObject'
import * as T from './materials'
import { M, C } from './materials'

type V = [number, number, number]
const unitBox = new THREE.BoxGeometry(1, 1, 1)

/** Box by centre and size; most of the room is made of these. */
export function B({ p, s, m, r }: { p: V; s: V; m: THREE.Material; r?: V }) {
  return <mesh position={p} scale={s} rotation={r} geometry={unitBox} material={m} />
}

const damp = THREE.MathUtils.damp

// ---------------------------------------------------------------- desk + computer

function TaperedLeg({ p, tilt = [0, 0] }: { p: V; tilt?: [number, number] }) {
  return (
    <mesh position={p} rotation={[tilt[0], 0, tilt[1]]} material={M.walnut}>
      <cylinderGeometry args={[0.024, 0.014, 0.72, 10]} />
    </mesh>
  )
}

export function Desk() {
  return (
    <group>
      <RoundedBox args={[2.4, 0.05, 0.8]} radius={0.02} position={[-0.6, 0.74, -3.05]} material={M.walnut} />
      <B p={[-0.85, 0.68, -3.42]} s={[1.85, 0.08, 0.03]} m={M.walnutDark} />
      <TaperedLeg p={[-1.72, 0.36, -2.74]} tilt={[0.06, 0.06]} />
      <TaperedLeg p={[-1.72, 0.36, -3.36]} tilt={[-0.06, 0.06]} />
      {/* pedestal legs */}
      <TaperedLeg p={[0.1, 0.06, -2.76]} />
      <TaperedLeg p={[0.5, 0.06, -2.76]} />
      <TaperedLeg p={[0.1, 0.06, -3.34]} />
      <TaperedLeg p={[0.5, 0.06, -3.34]} />
      <B p={[0.3, 0.42, -3.05]} s={[0.5, 0.6, 0.7]} m={M.walnutDark} />
      <Drawer y={0.32} />
      <Drawer y={0.2} />
    </group>
  )
}

function Drawer({ y, open = 0 }: { y: number; open?: number }) {
  return (
    <group position={[0.3, y, -2.7 + open]}>
      <B p={[0, 0, 0.005]} s={[0.46, 0.105, 0.02]} m={M.walnut} />
      <B p={[0, 0, 0.025]} s={[0.12, 0.014, 0.02]} m={M.brass} />
    </group>
  )
}

/** Top drawer: ACHIEVEMENTS. Slides out a little on hover, fully when opened. */
export function AchievementsDrawer() {
  return (
    <InteractiveObject section="achievements" label="Achievements" labelAt={[0.3, 0.75, -2.6]}>
      <TopDrawer />
    </InteractiveObject>
  )
}

function TopDrawer() {
  const { hover, active } = useInteraction()
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    ref.current!.position.z = damp(ref.current!.position.z, active ? 0.34 : hover ? 0.06 : 0, 6, dt)
  })
  return (
    <group ref={ref}>
      <group position={[0.3, 0.56, -2.7]}>
        <B p={[0, 0, 0.005]} s={[0.46, 0.15, 0.02]} m={M.walnut} />
        <B p={[0, 0, 0.025]} s={[0.14, 0.016, 0.02]} m={M.brass} />
        {/* drawer box with index cards inside */}
        <B p={[0, -0.01, -0.3]} s={[0.42, 0.12, 0.58]} m={M.walnutDark} />
        {[0, 1, 2, 3, 4].map((i) => (
          <B key={i} p={[0, 0.03, -0.08 - i * 0.05]} s={[0.36, 0.1, 0.006]} m={i % 2 ? M.ceramic : M.beige} />
        ))}
      </group>
    </group>
  )
}

/** Monitors, keyboard and mouse: PROJECTS. */
export function Computer() {
  return (
    <InteractiveObject section="projects" label="Projects" labelAt={[-0.75, 1.55, -3.2]}>
      <Screens />
    </InteractiveObject>
  )
}

function Screens() {
  const { hover, active } = useInteraction()
  const main = useMemo(() => M.screen(T.screenMain, 1.5), [])
  const side = useMemo(() => M.screen(T.screenCode, 1.3), [])
  const caret = useRef<THREE.Mesh>(null)
  useFrame(({ clock }, dt) => {
    const k = damp(main.color.r, active || hover ? 2.3 : 1.5, 5, dt)
    main.color.setScalar(k)
    caret.current!.visible = clock.elapsedTime % 1 < 0.55
  })
  return (
    <group>
      {/* main ultrawide */}
      <group position={[-0.75, 0.765, -3.2]}>
        <B p={[0, 0.008, 0]} s={[0.32, 0.016, 0.18]} m={M.blackMetal} />
        <B p={[0, 0.2, -0.03]} s={[0.05, 0.36, 0.03]} m={M.blackMetal} />
        <group position={[0, 0.42, 0]} rotation={[-0.06, 0, 0]}>
          <RoundedBox args={[1.06, 0.62, 0.04]} radius={0.012} material={M.bezel} />
          <mesh position={[0, 0, 0.021]} material={main}>
            <planeGeometry args={[1.02, 0.574]} />
          </mesh>
          <mesh ref={caret} position={[-0.17, -0.02, 0.022]}>
            <planeGeometry args={[0.018, 0.03]} />
            <meshBasicMaterial color={new THREE.Color(C.cream).multiplyScalar(2)} toneMapped={false} />
          </mesh>
        </group>
      </group>
      {/* vertical code monitor */}
      <group position={[-1.38, 0.765, -3.15]} rotation={[0, 0.38, 0]}>
        <B p={[0, 0.008, 0]} s={[0.22, 0.016, 0.16]} m={M.blackMetal} />
        <B p={[0, 0.2, -0.03]} s={[0.04, 0.36, 0.03]} m={M.blackMetal} />
        <group position={[0, 0.5, 0]}>
          <RoundedBox args={[0.38, 0.66, 0.035]} radius={0.01} material={M.bezel} />
          <mesh position={[0, 0, 0.019]} material={side}>
            <planeGeometry args={[0.35, 0.62]} />
          </mesh>
        </group>
      </group>
      {/* keyboard + mouse */}
      <RoundedBox args={[0.46, 0.022, 0.15]} radius={0.008} position={[-0.75, 0.777, -2.87]} material={M.beige} />
      <B p={[-0.75, 0.79, -2.87]} s={[0.42, 0.008, 0.12]} m={M.ceramic} />
      <RoundedBox args={[0.06, 0.03, 0.1]} radius={0.014} position={[-0.38, 0.78, -2.86]} material={M.beige} />
    </group>
  )
}

/** Phone on the desk: CONTACT. Lifts toward you on hover. */
export function Phone() {
  return (
    <InteractiveObject section="contact" label="Contact" labelAt={[0.38, 0.95, -2.86]}>
      <PhoneBody />
    </InteractiveObject>
  )
}

function PhoneBody() {
  const { hover, active } = useInteraction()
  const ref = useRef<THREE.Group>(null)
  const screen = useMemo(() => M.screen(T.phoneScreen, 1.2), [])
  useFrame((_, dt) => {
    const lift = active ? 1 : hover ? 0.5 : 0
    ref.current!.position.y = damp(ref.current!.position.y, 0.775 + lift * 0.08, 6, dt)
    ref.current!.rotation.x = damp(ref.current!.rotation.x, -Math.PI / 2 + lift * 0.7, 6, dt)
    screen.color.setScalar(damp(screen.color.r, hover || active ? 1.9 : 1.1, 6, dt))
  })
  return (
    <group ref={ref} position={[0.38, 0.775, -2.86]} rotation={[-Math.PI / 2, 0, 0.25]}>
      <RoundedBox args={[0.078, 0.16, 0.009]} radius={0.004} material={M.bezel} />
      <mesh position={[0, 0, 0.0047]} material={screen}>
        <planeGeometry args={[0.07, 0.15]} />
      </mesh>
    </group>
  )
}

export function DeskLamp() {
  return (
    <group position={[-1.7, 0.765, -2.98]}>
      <mesh position={[0, 0.012, 0]} material={M.brass}>
        <cylinderGeometry args={[0.09, 0.1, 0.024, 24]} />
      </mesh>
      <mesh position={[0.03, 0.2, -0.02]} rotation={[0, 0, -0.18]} material={M.brass}>
        <cylinderGeometry args={[0.011, 0.011, 0.38, 8]} />
      </mesh>
      <group position={[0.1, 0.42, -0.02]} rotation={[0, 0, 0.9]}>
        <mesh material={M.forestMetal}>
          <cylinderGeometry args={[0.05, 0.11, 0.16, 24, 1, true]} />
        </mesh>
        <mesh position={[0, -0.04, 0]} material={M.bulb}>
          <sphereGeometry args={[0.035, 16, 12]} />
        </mesh>
      </group>
      <pointLight position={[0.22, 0.32, 0.02]} color="#ffb067" intensity={5} distance={4.5} decay={1.4} />
    </group>
  )
}

export function DeskClutter() {
  const photo = useTexture('/images/teva-mirror.jpg')
  photo.colorSpace = THREE.SRGBColorSpace
  return (
    <group>
      {/* mug with the T// mark */}
      <group position={[0.52, 0.765, -3.12]} rotation={[0, -0.9, 0]}>
        <mesh position={[0, 0.055, 0]}>
          <cylinderGeometry args={[0.042, 0.04, 0.11, 24]} />
          <meshStandardMaterial map={T.mugPrint} roughness={0.35} />
        </mesh>
        <mesh position={[0.05, 0.055, 0]} rotation={[0, 0, Math.PI / 2]} material={M.navyCeramic}>
          <torusGeometry args={[0.026, 0.007, 8, 16]} />
        </mesh>
      </group>
      {/* framed mirror selfie */}
      <group position={[0.2, 0.765, -3.3]} rotation={[-0.12, -0.2, 0]}>
        <B p={[0, 0.13, 0]} s={[0.16, 0.26, 0.015]} m={M.walnut} />
        <mesh position={[0, 0.13, 0.009]}>
          <planeGeometry args={[0.126, 0.224]} />
          <meshStandardMaterial map={photo} roughness={0.5} />
        </mesh>
      </group>
      {/* notebook + pencil */}
      <B p={[-0.15, 0.772, -2.95]} s={[0.17, 0.014, 0.23]} m={M.forestFabric} r={[0, 0.3, 0]} />
      <B p={[-0.13, 0.784, -2.93]} s={[0.006, 0.006, 0.17]} m={M.amberPaint} r={[0, 0.5, 0]} />
    </group>
  )
}

// ---------------------------------------------------------------- chair

export function DeskChair({ children }: { children?: React.ReactNode }) {
  return (
    <group>
      {/* five-star base */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
          <B p={[0, 0.06, 0.18]} s={[0.04, 0.03, 0.34]} m={M.blackMetal} />
          <mesh position={[0, 0.03, 0.34]} material={M.blackMetal}>
            <sphereGeometry args={[0.03, 10, 8]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.25, 0]} material={M.brass}>
        <cylinderGeometry args={[0.03, 0.03, 0.36, 12]} />
      </mesh>
      <RoundedBox args={[0.56, 0.09, 0.52]} radius={0.04} position={[0, 0.45, 0.02]} material={M.leatherBlack} />
      <RoundedBox args={[0.54, 0.72, 0.1]} radius={0.05} position={[0, 0.85, -0.25]} rotation={[-0.16, 0, 0]} material={M.leatherBlack} />
      <RoundedBox args={[0.3, 0.12, 0.08]} radius={0.04} position={[0, 1.18, -0.3]} rotation={[-0.16, 0, 0]} material={M.leatherBlack} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <B p={[s * 0.32, 0.58, 0.05]} s={[0.07, 0.035, 0.36]} m={M.walnut} />
          <B p={[s * 0.32, 0.51, 0.05]} s={[0.025, 0.12, 0.025]} m={M.blackMetal} />
        </group>
      ))}
      <group position={[0, 0.47, 0]}>{children}</group>
    </group>
  )
}

// ---------------------------------------------------------------- framed pictures (experience)

export function ExperienceFrames() {
  return (
    <group>
      {experience.map((m, i) => {
        const x = -0.75 + (i - (experience.length - 1) / 2) * 0.8
        return (
          <InteractiveObject key={m.id} section="experience" detail={m.id} label={`Experience: ${m.short}`} labelAt={[x, 2.68, -3.4]}>
            <Frame x={x} tex={T.frameTextures[i]} />
          </InteractiveObject>
        )
      })}
    </group>
  )
}

function Frame({ x, tex }: { x: number; tex: THREE.Texture }) {
  const { hover, active } = useInteraction()
  const ref = useRef<THREE.Group>(null)
  const mat = useMemo(() => M.print(tex, 0.6), [tex])
  useFrame((_, dt) => {
    ref.current!.rotation.z = damp(ref.current!.rotation.z, hover && !active ? 0.035 : 0, 6, dt)
    ref.current!.position.z = damp(ref.current!.position.z, active ? -3.38 : -3.46, 6, dt)
  })
  return (
    <group ref={ref} position={[x, 2.2, -3.46]}>
      <B p={[0, 0, 0]} s={[0.66, 0.8, 0.04]} m={M.walnut} />
      <B p={[0, 0, 0.021]} s={[0.6, 0.74, 0.004]} m={M.ceramic} />
      <mesh position={[0, 0, 0.025]} material={mat}>
        <planeGeometry args={[0.5, 0.625]} />
      </mesh>
      <mesh position={[0, 0.46, 0.05]} rotation={[0.5, 0, 0]} material={M.brass}>
        <cylinderGeometry args={[0.012, 0.03, 0.05, 12]} />
      </mesh>
    </group>
  )
}

export function Poster({ p, size, tex, frame = M.walnut, r }: { p: V; size: [number, number]; tex: THREE.Texture; frame?: THREE.Material; r?: V }) {
  const mat = useMemo(() => M.print(tex, 0.7), [tex])
  return (
    <group position={p} rotation={r}>
      <B p={[0, 0, 0]} s={[size[0] + 0.06, size[1] + 0.06, 0.03]} m={frame} />
      <mesh position={[0, 0, 0.016]} material={mat}>
        <planeGeometry args={size} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- bookshelf (skills)

const SHELF = { x: -4.3, z: -1.4, w: 2.2, d: 0.4, h: 2.2 }
const ROWS = [0.62, 1.12, 1.62] // book rows (board tops)
const SPINE_COLORS: [string, string][] = [
  [C.forest, C.cream],
  [C.walnut, C.cream],
  ['#2c3550', C.cream],
  [C.amber, C.navy],
  [C.sage, C.navy],
  [C.cream, C.forest],
]

export function Bookshelf() {
  return (
    <InteractiveObject section="skills" label="Skills" labelAt={[SHELF.x, 2.45, SHELF.z]}>
      <ShelfBody />
    </InteractiveObject>
  )
}

function ShelfBody() {
  const { hover, active } = useInteraction()
  const featured = useRef<THREE.Group>(null)
  const { x, z, w, d, h } = SHELF
  const books = useMemo(() => {
    const out: { p: V; s: V; c: string; tilt: number }[] = []
    let seed = 3
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const palette = ['#3a2a20', '#5b3b2a', '#263B32', '#2c3550', '#8b5a3a', '#a8794f', '#6d7f6f', '#7a2f2a', '#c7b48a', '#3d4a3f']
    ROWS.forEach((row) =>
      [-1, 1].forEach((col) => {
        let zz = z + col * 0.53 - 0.47 + 0.26 // leave room for the labelled volumes
        const end = z + col * 0.53 + 0.38
        while (zz < end) {
          const bw = 0.028 + rand() * 0.03
          const bh = 0.26 + rand() * 0.13
          const leaning = zz + bw > end - 0.05 && rand() < 0.5
          out.push({ p: [x + 0.02, row + bh / 2 + 0.005, zz + bw / 2], s: [0.26 + rand() * 0.06, bh, bw], c: palette[Math.floor(rand() * palette.length)], tilt: leaning ? 0.25 : 0 })
          zz += bw + 0.003
        }
      }),
    )
    return out
  }, [x, z])
  const inst = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const col = new THREE.Color()
    books.forEach((b, i) => {
      q.setFromEuler(new THREE.Euler(b.tilt, 0, 0))
      inst.current!.setMatrixAt(i, m.compose(new THREE.Vector3(...b.p), q, new THREE.Vector3(...b.s)))
      inst.current!.setColorAt(i, col.set(b.c))
    })
    inst.current!.instanceMatrix.needsUpdate = true
    inst.current!.instanceColor!.needsUpdate = true
  }, [books])
  const spines = useMemo(
    () =>
      skillShelves.map((s, i) => {
        const [bg, ink] = SPINE_COLORS[i % SPINE_COLORS.length]
        const spine = M.print(T.spineTex(s.shelf, bg, ink), 0.7)
        const plain = new THREE.MeshStandardMaterial({ color: bg, roughness: 0.75 })
        return [plain, plain, plain, plain, spine, plain] // +x face carries the title
      }),
    [],
  )
  useFrame((_, dt) => {
    featured.current!.position.x = damp(featured.current!.position.x, hover || active ? 0.07 : 0, 6, dt)
  })
  return (
    <group>
      {/* carcass */}
      <B p={[x, h / 2, z - w / 2]} s={[d, h, 0.04]} m={M.walnut} />
      <B p={[x, h / 2, z + w / 2]} s={[d, h, 0.04]} m={M.walnut} />
      <B p={[x - d / 2 + 0.01, h / 2, z]} s={[0.02, h, w]} m={M.walnutDark} />
      <B p={[x, 1.37, z]} s={[d, 1.5, 0.03]} m={M.walnut} />
      {[0.1, ...ROWS, 2.12].map((y) => (
        <B key={y} p={[x, y - 0.015, z]} s={[d, 0.03, w]} m={M.walnut} />
      ))}
      <B p={[x, h + 0.02, z]} s={[d + 0.04, 0.04, w + 0.06]} m={M.walnut} />
      {/* closed cabinet at the bottom */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <B p={[x + d / 2 - 0.01, 0.35, z + s * 0.54]} s={[0.02, 0.48, 1.04]} m={M.walnutDark} />
          <B p={[x + d / 2 + 0.01, 0.42, z + s * 0.08]} s={[0.015, 0.1, 0.015]} m={M.brass} />
        </group>
      ))}
      <instancedMesh ref={inst} args={[unitBox, undefined, books.length]}>
        <meshStandardMaterial roughness={0.75} />
      </instancedMesh>
      {/* one labelled volume per skill category */}
      <group ref={featured}>
        {skillShelves.map((s, i) => {
          const slot = i % 6 // six compartments; a second volume joins the first in the same one
          const row = ROWS[Math.floor(slot / 2)]
          const col = slot % 2 ? 1 : -1
          const zz = z + col * 0.53 - 0.42 + Math.floor(i / 6) * 0.085
          return <mesh key={s.shelf} position={[x + 0.03, row + 0.21, zz]} scale={[0.29, 0.42, 0.075]} geometry={unitBox} material={spines[i]} />
        })}
      </group>
    </group>
  )
}

export function Collectibles() {
  const { x, z } = SHELF
  const top = 2.24
  return (
    <group>
      {/* astronaut */}
      <group position={[x, top, z - 0.75]} rotation={[0, Math.PI / 2 - 0.4, 0]} scale={0.9}>
        <RoundedBox args={[0.12, 0.14, 0.08]} radius={0.03} position={[0, 0.12, 0]} material={M.ceramic} />
        <mesh position={[0, 0.25, 0]} material={M.ceramic}>
          <sphereGeometry args={[0.065, 20, 16]} />
        </mesh>
        <mesh position={[0, 0.25, 0.04]} scale={[1, 0.8, 0.6]}>
          <sphereGeometry args={[0.045, 20, 16]} />
          <meshStandardMaterial color="#14161c" metalness={0.8} roughness={0.15} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.035, 0.03, 0]} material={M.ceramic}>
            <capsuleGeometry args={[0.025, 0.05, 6, 10]} />
          </mesh>
        ))}
      </group>
      {/* pixel cat with glowing eyes */}
      <group position={[x, top, z + 0.7]} rotation={[0, Math.PI / 2 - 0.3, 0]}>
        <B p={[0, 0.07, 0]} s={[0.12, 0.14, 0.1]} m={M.bezel} />
        <B p={[0, 0.17, 0]} s={[0.14, 0.11, 0.11]} m={M.bezel} />
        <B p={[-0.045, 0.24, 0]} s={[0.035, 0.04, 0.04]} m={M.bezel} />
        <B p={[0.045, 0.24, 0]} s={[0.035, 0.04, 0.04]} m={M.bezel} />
        <B p={[-0.03, 0.18, 0.056]} s={[0.022, 0.022, 0.005]} m={M.warmGlow} />
        <B p={[0.03, 0.18, 0.056]} s={[0.022, 0.022, 0.005]} m={M.warmGlow} />
      </group>
      {/* little racing car */}
      <group position={[x + 0.02, top, z + 0.15]} rotation={[0, -0.5, 0]}>
        <RoundedBox args={[0.07, 0.03, 0.26]} radius={0.012} position={[0, 0.03, 0]} material={M.navyCeramic} />
        <B p={[0, 0.05, -0.01]} s={[0.04, 0.025, 0.07]} m={M.bezel} />
        <B p={[0, 0.03, 0.14]} s={[0.12, 0.01, 0.03]} m={M.amberPaint} />
        <B p={[0, 0.06, -0.13]} s={[0.11, 0.012, 0.03]} m={M.amberPaint} />
        {[-1, 1].flatMap((sx) =>
          [-1, 1].map((sz) => (
            <mesh key={`${sx}${sz}`} position={[sx * 0.05, 0.022, sz * 0.08]} rotation={[0, 0, Math.PI / 2]} material={M.bezel}>
              <cylinderGeometry args={[0.022, 0.022, 0.025, 14]} />
            </mesh>
          )),
        )}
      </group>
      {/* trailing plant */}
      <group position={[x + 0.05, top, z - 0.3]}>
        <mesh position={[0, 0.07, 0]} material={M.ceramic}>
          <cylinderGeometry args={[0.08, 0.06, 0.14, 18]} />
        </mesh>
        <Vine from={[0.06, 0.13, 0]} n={7} />
        <Vine from={[0.06, 0.13, 0.05]} n={5} />
        <Vine from={[0, 0.15, -0.04]} n={6} up />
      </group>
    </group>
  )
}

function Vine({ from, n, up }: { from: V; n: number; up?: boolean }) {
  return (
    <group position={from}>
      {Array.from({ length: n }, (_, i) => (
        <mesh
          key={i}
          position={[up ? Math.sin(i) * 0.03 : 0.05 + Math.sin(i * 1.3) * 0.03, up ? i * 0.03 : -i * 0.07, Math.cos(i * 1.7) * 0.04]}
          rotation={[i, i * 0.7, 0.4]}
          scale={[0.04, 0.006, 0.028]}
          material={i % 3 ? M.leaf : M.leafDark}
        >
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

// ---------------------------------------------------------------- door (socials)

export function Door() {
  return (
    <InteractiveObject section="socials" label="Socials" labelAt={[2.9, 2.45, -3.4]}>
      <DoorBody />
    </InteractiveObject>
  )
}

function DoorBody() {
  const { hover, active } = useInteraction()
  const hinge = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)
  useFrame((_, dt) => {
    const target = active ? 1.15 : hover ? 0.32 : 0
    hinge.current!.rotation.y = damp(hinge.current!.rotation.y, target, 4, dt)
    light.current!.intensity = damp(light.current!.intensity, 0.6 + hinge.current!.rotation.y * 3, 4, dt)
  })
  return (
    <group>
      {/* casing */}
      <B p={[2.36, 1.12, -3.47]} s={[0.08, 2.3, 0.06]} m={M.walnut} />
      <B p={[3.44, 1.12, -3.47]} s={[0.08, 2.3, 0.06]} m={M.walnut} />
      <B p={[2.9, 2.27, -3.47]} s={[1.16, 0.08, 0.06]} m={M.walnut} />
      <group ref={hinge} position={[2.4, 0, -3.52]}>
        <group position={[0.5, 1.1, 0]}>
          <B p={[0, 0, 0]} s={[0.99, 2.19, 0.05]} m={M.doorPaint} />
          {[0.5, -0.45].map((y) => (
            <B key={y} p={[0, y, 0.028]} s={[0.7, 0.75, 0.012]} m={M.doorPanel} />
          ))}
          <mesh position={[0.38, -0.05, 0.05]} material={M.brass}>
            <sphereGeometry args={[0.035, 16, 12]} />
          </mesh>
          <mesh position={[0.38, -0.05, -0.05]} material={M.brass}>
            <sphereGeometry args={[0.035, 16, 12]} />
          </mesh>
        </group>
      </group>
      {/* warm hallway behind the door */}
      <B p={[2.9, 1.2, -4.4]} s={[1.6, 2.6, 0.05]} m={M.hallGlow} />
      <B p={[2.3, 1.2, -4.0]} s={[0.05, 2.6, 0.9]} m={M.hall} />
      <B p={[3.5, 1.2, -4.0]} s={[0.05, 2.6, 0.9]} m={M.hall} />
      <B p={[2.9, 2.45, -4.0]} s={[1.2, 0.05, 0.9]} m={M.hall} />
      <B p={[2.9, 0.0, -4.0]} s={[1.2, 0.02, 0.9]} m={M.floor} />
      <pointLight ref={light} position={[2.9, 1.9, -3.9]} color="#ffb36b" intensity={0.6} distance={4} decay={1.5} />
    </group>
  )
}

// ---------------------------------------------------------------- lounge corner + decor

export function Lounge() {
  return (
    <group>
      {/* mid-century armchair */}
      <group position={[3.15, 0, -1.5]} rotation={[0, -0.75, 0]}>
        {[-1, 1].flatMap((sx) =>
          [-1, 1].map((sz) => <TaperedLeg key={`${sx}${sz}`} p={[sx * 0.3, 0.12, sz * 0.27]} tilt={[sz * 0.15, -sx * 0.15]} />),
        )}
        <RoundedBox args={[0.78, 0.12, 0.7]} radius={0.03} position={[0, 0.27, 0]} material={M.walnut} />
        <RoundedBox args={[0.68, 0.14, 0.62]} radius={0.06} position={[0, 0.39, 0.02]} material={M.velvetAmber} />
        <RoundedBox args={[0.7, 0.62, 0.16]} radius={0.07} position={[0, 0.7, -0.3]} rotation={[-0.2, 0, 0]} material={M.velvetAmber} />
        {[-1, 1].map((s) => (
          <B key={s} p={[s * 0.39, 0.5, 0.02]} s={[0.06, 0.05, 0.64]} m={M.walnut} />
        ))}
        <RoundedBox args={[0.32, 0.22, 0.1]} radius={0.05} position={[0.12, 0.55, -0.15]} rotation={[-0.3, 0.3, 0.1]} material={M.sageFabric} />
      </group>
      {/* side table with the reading stack */}
      <group position={[3.95, 0, -2.45]}>
        <mesh position={[0, 0.52, 0]} material={M.walnut}>
          <cylinderGeometry args={[0.28, 0.28, 0.035, 32]} />
        </mesh>
        <mesh position={[0, 0.26, 0]} material={M.brass}>
          <cylinderGeometry args={[0.02, 0.02, 0.5, 10]} />
        </mesh>
        <mesh position={[0, 0.01, 0]} material={M.brass}>
          <cylinderGeometry args={[0.16, 0.18, 0.02, 24]} />
        </mesh>
        <BookStack />
      </group>
      {/* floor lamp */}
      <group position={[4.05, 0, -0.75]}>
        <mesh position={[0, 0.015, 0]} material={M.brass}>
          <cylinderGeometry args={[0.16, 0.17, 0.03, 24]} />
        </mesh>
        <mesh position={[0, 0.78, 0]} material={M.brass}>
          <cylinderGeometry args={[0.014, 0.014, 1.55, 8]} />
        </mesh>
        <mesh position={[0, 1.58, 0]} material={M.shadeGlow}>
          <cylinderGeometry args={[0.18, 0.24, 0.3, 28, 1, true]} />
        </mesh>
        <pointLight position={[0, 1.5, 0]} color="#ffb36b" intensity={2.6} distance={5} decay={1.4} />
      </group>
      <Rug />
    </group>
  )
}

function BookStack() {
  const titles = ['Product Thinking', 'Clean Code', 'System Design']
  const mats = useMemo(
    () =>
      titles.map((t, i) => {
        const [bg, ink] = SPINE_COLORS[(i * 2 + 1) % SPINE_COLORS.length]
        const plain = new THREE.MeshStandardMaterial({ color: bg, roughness: 0.75 })
        const spine = M.print(T.spineTex(t, bg, ink), 0.7)
        return [plain, plain, plain, plain, spine, plain]
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  return (
    <group position={[0, 0.54, 0]}>
      {mats.map((m, i) => (
        // spine textures are drawn vertically; rotate so the title reads along the book
        <mesh key={i} position={[0, 0.022 + i * 0.045, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2 + i * 0.2 - 0.9]} scale={[0.2, 0.28, 0.042]} geometry={unitBox} material={m} />
      ))}
    </group>
  )
}

function Rug() {
  return (
    <mesh position={[-0.3, 0.006, -1.45]} rotation={[-Math.PI / 2, 0, 0]} material={M.rug}>
      <planeGeometry args={[3.6, 2.5]} />
    </mesh>
  )
}

export function Credenza() {
  return (
    <group>
      <group position={[-2.85, 0, -3.2]}>
        {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <TaperedLeg key={`${sx}${sz}`} p={[sx * 0.6, 0.06, sz * 0.17]} />))}
        <RoundedBox args={[1.36, 0.46, 0.46]} radius={0.015} position={[0, 0.38, 0]} material={M.walnut} />
        {[-0.45, 0, 0.45].map((x) => (
          <group key={x}>
            <B p={[x, 0.38, 0.232]} s={[0.43, 0.4, 0.01]} m={M.walnutDark} />
            <B p={[x, 0.5, 0.245]} s={[0.08, 0.012, 0.015]} m={M.brass} />
          </group>
        ))}
      </group>
      {/* retro CRT computer */}
      <group position={[-3.05, 0.61, -3.22]} rotation={[0, 0.15, 0]}>
        <RoundedBox args={[0.44, 0.38, 0.4]} radius={0.03} position={[0, 0.19, 0]} material={M.beige} />
        <B p={[0, 0.21, 0.195]} s={[0.36, 0.28, 0.02]} m={M.bezel} />
        <mesh position={[0, 0.21, 0.207]} material={M.screen(T.screenCRT, 1.4)}>
          <planeGeometry args={[0.32, 0.25]} />
        </mesh>
        <RoundedBox args={[0.4, 0.03, 0.14]} radius={0.01} position={[0, 0.015, 0.33]} material={M.beige} />
      </group>
      {/* gamepad */}
      <group position={[-2.42, 0.62, -3.08]} rotation={[0, -0.4, 0]}>
        <RoundedBox args={[0.16, 0.03, 0.08]} radius={0.014} material={M.bezel} />
        <B p={[0.04, 0.018, 0]} s={[0.012, 0.008, 0.012]} m={M.amberPaint} />
        <B p={[-0.04, 0.018, 0]} s={[0.03, 0.008, 0.01]} m={M.ceramic} />
      </group>
      <Plant p={[-2.32, 0.61, -3.32]} scale={0.45} />
    </group>
  )
}

export function Plant({ p, scale = 1 }: { p: V; scale?: number }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => {
        const a = i * 2.4
        const lift = 0.55 + (i % 4) * 0.18
        return { a, lift, len: 0.32 + (i % 3) * 0.08 }
      }),
    [],
  )
  return (
    <group position={p} scale={scale}>
      <mesh position={[0, 0.17, 0]} material={M.navyCeramic}>
        <cylinderGeometry args={[0.19, 0.14, 0.34, 24]} />
      </mesh>
      <mesh position={[0, 0.335, 0]} material={M.soil}>
        <cylinderGeometry args={[0.175, 0.175, 0.01, 24]} />
      </mesh>
      {leaves.map(({ a, lift, len }, i) => (
        <group key={i} position={[0, 0.34, 0]} rotation={[0, a, 0]}>
          <group rotation={[0, 0, -lift]}>
            <mesh position={[0, len * 0.5, 0]} material={M.leafDark}>
              <cylinderGeometry args={[0.006, 0.008, len, 5]} />
            </mesh>
            <mesh position={[0.07, len + 0.06, 0]} rotation={[0, 0, -0.9]} scale={[0.16, 0.012, 0.11]} material={i % 2 ? M.leaf : M.leafDark}>
              <sphereGeometry args={[1, 12, 8]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}

export function Window() {
  // opening in the left wall: z 0.7..2.1, y 1.05..2.45
  const z0 = 0.7
  const z1 = 2.1
  const y0 = 1.05
  const y1 = 2.45
  const zc = (z0 + z1) / 2
  const yc = (y0 + y1) / 2
  return (
    <group>
      <B p={[-4.6, y0 - 0.02, zc]} s={[0.32, 0.04, z1 - z0 + 0.16]} m={M.walnut} />
      <B p={[-4.6, y1 + 0.02, zc]} s={[0.22, 0.04, z1 - z0 + 0.08]} m={M.walnut} />
      <B p={[-4.6, yc, z0 - 0.02]} s={[0.22, y1 - y0, 0.04]} m={M.walnut} />
      <B p={[-4.6, yc, z1 + 0.02]} s={[0.22, y1 - y0, 0.04]} m={M.walnut} />
      <B p={[-4.62, yc, zc]} s={[0.04, y1 - y0, 0.03]} m={M.walnut} />
      <B p={[-4.62, yc + 0.2, zc]} s={[0.04, 0.03, z1 - z0]} m={M.walnut} />
      <mesh position={[-4.63, yc, zc]} rotation={[0, Math.PI / 2, 0]} material={M.glass}>
        <planeGeometry args={[z1 - z0, y1 - y0]} />
      </mesh>
      {/* the view: Cairo at dusk */}
      <mesh position={[-5.25, 1.6, zc]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.8, 2.5]} />
        <meshBasicMaterial map={T.skyTex} toneMapped={false} />
      </mesh>
      {/* curtains + rod */}
      <mesh position={[-4.38, 2.66, zc]} rotation={[Math.PI / 2, 0, 0]} material={M.brass}>
        <cylinderGeometry args={[0.012, 0.012, 2.1, 8]} />
      </mesh>
      {[z0 - 0.17, z1 + 0.17].map((cz) =>
        [0, 1, 2, 3, 4, 5, 6].map((k) => (
          // overlapping tubes read as pleated fabric
          <mesh key={`${cz}${k}`} position={[-4.4 + (k % 2) * 0.025, 1.34, cz + (k - 3) * 0.042]} material={M.sageFabric}>
            <cylinderGeometry args={[0.04, 0.05, 2.6, 14, 1, true]} />
          </mesh>
        )),
      )}
    </group>
  )
}
