import { forwardRef, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

// TEVA's head, sculpted from a sphere. Every feature is a smooth mask over the unit-sphere
// direction (x right, y up, z forward); the same masks paint the texture and push the
// geometry, so the beard, brows and fade line up with the shape underneath.
// Reference: the portrait photos (full short beard, thick straight brows, curly high top, skin fade).

const SCALE = { x: 0.12, y: 0.142, z: 0.132 }
const g = (v: number, s: number) => Math.exp(-(v * v) / (2 * s * s))
const sm = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const front = (z: number, a = 0.72, b = 0.92) => sm(a, b, z)

export function hairline(x: number, z: number) {
  return 0.5 - 0.16 * x * x - 0.22 * Math.max(0, -z)
}

function masks(x: number, y: number, z: number) {
  const ax = Math.abs(x)
  const top = sm(hairline(x, z) - 0.03, hairline(x, z) + 0.03, y)
  const face = sm(0.15, 0.42, z) * (1 - sm(0.7, 0.86, ax))
  // beard: below a line running from the sideburns down to the mouth corners
  const line = -0.42 + 0.62 * Math.max(0, ax - 0.24)
  const lips = g(x, 0.17) * g(y + 0.52, 0.05) * front(z, 0.65, 0.85)
  const zLimit = 0.12 - 0.5 * sm(-0.35, -0.8, y) // in front of the ears, wrapping back only under the jaw
  let beard = sm(line + 0.05, line - 0.05, y) * sm(zLimit - 0.08, zLimit + 0.08, z) * (1 - Math.min(1, lips * 1.4))
  beard = Math.max(beard, g(x, 0.23) * g(y + 0.43, 0.045) * front(z, 0.65, 0.85)) // mustache
  const brow =
    sm(0.19, 0.15, Math.abs(ax - 0.32)) * g(y - (0.305 + 0.05 * (ax - 0.32)), 0.034) * front(z, 0.55, 0.8) * sm(0.06, 0.12, ax)
  const fade = (1 - face) * (1 - top) * sm(-0.55, -0.3, y)
  return { top, face, beard, lips, brow, fade, ax }
}

function displacement(x: number, y: number, z: number) {
  const { beard, ax } = masks(x, y, z)
  const f = front(z)
  let r = 1
  r += 0.05 * g(y - 0.28, 0.07) * f * (1 - sm(0.5, 0.72, ax)) // brow ridge
  r -= 0.075 * g(ax - 0.33, 0.1) * g(y - 0.15, 0.075) * front(z, 0.5, 0.85) // eye sockets
  // nose: bridge growing toward a broad, rounded tip with soft nostril wings
  r += (0.02 + 0.1 * sm(0.1, -0.2, y)) * g(x, 0.08 + 0.03 * sm(0, -0.25, y)) * g(y + 0.08, 0.13) * front(z, 0.82, 0.97)
  r += 0.1 * g(x, 0.12) * g(y + 0.23, 0.07) * f
  r += 0.065 * g(ax - 0.13, 0.055) * g(y + 0.27, 0.05) * f
  r += 0.035 * g(ax - 0.5, 0.14) * g(y + 0.06, 0.13) * front(z, 0.3, 0.7) // cheekbones
  r += (0.045 * g(y + 0.49, 0.035) + 0.06 * g(y + 0.565, 0.04)) * g(x, 0.16) * f // lips, fuller below
  r -= 0.03 * g(x, 0.19) * g(y + 0.525, 0.012) * f // mouth line
  r += 0.045 * g(x, 0.3) * g(y + 0.76, 0.12) * front(z, 0.4, 0.8) // chin
  r += 0.042 * beard + 0.03 * beard * g(x, 0.35) * g(y + 0.82, 0.16) // beard volume, fuller at the chin
  return r
}

function paint() {
  const W = 1024
  const H = 512
  const color = document.createElement('canvas')
  color.width = W
  color.height = H
  const bump = document.createElement('canvas')
  bump.width = W
  bump.height = H
  const ci = color.getContext('2d')!.createImageData(W, H)
  const bi = bump.getContext('2d')!.createImageData(W, H)
  let seed = 9
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

  const skin = [194, 152, 130]
  const hair = [22, 16, 13]
  const lipC = [165, 102, 92]
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t)

  for (let py = 0; py < H; py++) {
    const theta = ((py + 0.5) / H) * Math.PI
    for (let px = 0; px < W; px++) {
      const phi = ((px + 0.5) / W) * Math.PI * 2
      const x = -Math.cos(phi) * Math.sin(theta)
      const y = Math.cos(theta)
      const z = Math.sin(phi) * Math.sin(theta)
      const m = masks(x, y, z)
      const n = rand()
      // warmer nose and cheeks, a touch of shadow around the eyes
      let c = mix(skin, [200, 140, 118], 0.22 * g(x, 0.2) * g(y + 0.15, 0.15) + 0.3 * g(m.ax - 0.48, 0.12) * g(y + 0.12, 0.1))
      c = mix(c, [150, 104, 88], 0.3 * g(m.ax - 0.33, 0.1) * g(y - 0.13, 0.06))
      c = mix(c, lipC, Math.min(1, m.lips * 1.3))
      // skin fade: almost skin at the bottom, dark near the top hair
      c = mix(c, [42, 31, 26], m.fade * (0.45 + 0.45 * sm(-0.4, 0.35, y)) * (0.85 + 0.3 * n))
      c = mix(c, hair, m.top)
      const hairy = Math.min(1, m.beard * (0.86 + 0.28 * n))
      c = mix(c, [30, 21, 16], hairy)
      c = mix(c, hair, Math.min(1, m.brow * 1.6) * (0.8 + 0.4 * n))
      const i = (py * W + px) * 4
      ci.data[i] = c[0]
      ci.data[i + 1] = c[1]
      ci.data[i + 2] = c[2]
      ci.data[i + 3] = 255
      const b = 128 + (Math.max(m.beard, m.top, m.brow, m.fade * 0.5) * (n - 0.5) * 200) | 0
      bi.data[i] = bi.data[i + 1] = bi.data[i + 2] = b
      bi.data[i + 3] = 255
    }
  }
  color.getContext('2d')!.putImageData(ci, 0, 0)
  bump.getContext('2d')!.putImageData(bi, 0, 0)
  const map = new THREE.CanvasTexture(color)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return { map, bumpMap: new THREE.CanvasTexture(bump) }
}

function sculpt() {
  const geo = new THREE.SphereGeometry(1, 128, 96)
  const p = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize()
    const r = displacement(v.x, v.y, v.z)
    const jaw = 1 + 0.035 * sm(0.15, -0.65, v.y) // fuller lower face
    p.setXYZ(i, v.x * r * SCALE.x * jaw, v.y * r * SCALE.y, v.z * r * SCALE.z * (v.z < 0 ? 0.96 : 1))
  }
  geo.computeVertexNormals()
  return geo
}

/** Point on the sculpted surface for a unit direction, in head space. */
export function surface(dir: THREE.Vector3) {
  const d = dir.clone().normalize()
  const r = displacement(d.x, d.y, d.z)
  return new THREE.Vector3(d.x * r * SCALE.x * (1 + 0.035 * sm(0.15, -0.65, d.y)), d.y * r * SCALE.y, d.z * r * SCALE.z)
}

const eyeWhite = new THREE.MeshStandardMaterial({ color: '#efe9df', roughness: 0.25 })
const iris = new THREE.MeshStandardMaterial({ color: '#4a2c1b', roughness: 0.2 })
const pupil = new THREE.MeshStandardMaterial({ color: '#0b0706', roughness: 0.1 })
const glint = new THREE.MeshBasicMaterial({ color: '#ffffff' })
const lash = new THREE.MeshStandardMaterial({ color: '#120c0a', roughness: 0.8 })

export const SculptedHead = forwardRef<THREE.Group, { skin: THREE.Material }>(function SculptedHead({ skin }, eyesRef) {
  const geo = useMemo(sculpt, [])
  const mat = useMemo(() => {
    const { map, bumpMap } = paint()
    return new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: 1.2, roughness: 0.62 })
  }, [])

  // eyes sit in the sockets the sculpt carved
  const eyes = useMemo(
    () =>
      [1, -1].map((s) => {
        const p = surface(new THREE.Vector3(s * 0.33, 0.15, 0.93))
        return { s, p: [p.x, p.y, p.z - 0.011] as [number, number, number] }
      }),
    [],
  )

  // a dense, tall crown of small curls above the hairline
  const curls = useMemo(() => {
    let seed = 4
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const out: THREE.Matrix4[] = []
    const d = new THREE.Vector3()
    while (out.length < 900) {
      d.set(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1)
      if (d.lengthSq() > 1 || d.lengthSq() < 0.01) continue
      d.normalize()
      const above = d.y - hairline(d.x, d.z) - 0.1 * Math.abs(d.x) // sides stay faded
      if (above < 0.02) continue
      // close to the scalp at the hairline, rising into a tall crown; a little forward volume on top
      const rise = sm(0.0, 0.42, above)
      const lift = 1.02 + 0.34 * rise + 0.1 * Math.max(0, d.z) * rise + rand() * 0.04
      const pos = new THREE.Vector3(d.x * SCALE.x * 0.97, d.y * SCALE.y, d.z * SCALE.z).multiplyScalar(lift)
      const s = 0.0105 + (0.006 + 0.004 * rise) * rand()
      out.push(new THREE.Matrix4().compose(pos, new THREE.Quaternion(), new THREE.Vector3(s, s * 0.9, s)))
    }
    return out
  }, [])
  const curlRef = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    curls.forEach((m, i) => curlRef.current!.setMatrixAt(i, m))
    curlRef.current!.instanceMatrix.needsUpdate = true
  }, [curls])
  const sphere = useMemo(() => new THREE.SphereGeometry(1, 10, 8), [])
  const hairMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#15100d', roughness: 0.78 }), [])

  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow />
      {/* solid mass under the curls so no scalp shows through */}
      <mesh position={[0, 0.035, 0.004]} scale={[SCALE.x * 1.03, SCALE.y * 1.1, SCALE.z * 1.08]} material={hairMat}>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, 1.0]} />
      </mesh>
      <instancedMesh ref={curlRef} args={[sphere, hairMat, curls.length]} castShadow />
      {/* ears */}
      {[1, -1].map((s) => (
        <group key={s} position={[s * SCALE.x * 1.06, 0.0, -0.01]} rotation={[0, s * 0.3, 0]}>
          <mesh scale={[0.012, 0.032, 0.022]} material={skin}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
          <mesh position={[s * 0.004, 0, 0.003]} scale={[0.006, 0.019, 0.012]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#9c6c58" roughness={0.7} />
          </mesh>
        </group>
      ))}
      <group ref={eyesRef}>
        {eyes.map(({ s, p }) => (
          <group key={s} position={p} rotation={[0, s * 0.12, 0]} scale={1.1}>
            <mesh scale={[0.0185, 0.0145, 0.014]} material={eyeWhite}>
              <sphereGeometry args={[1, 20, 14]} />
            </mesh>
            <mesh position={[0, -0.0005, 0.0115]} scale={[0.0085, 0.0085, 0.004]} material={iris}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
            <mesh position={[0, -0.0005, 0.0142]} scale={[0.0042, 0.0042, 0.002]} material={pupil}>
              <sphereGeometry args={[1, 12, 8]} />
            </mesh>
            <mesh position={[s * -0.003, 0.003, 0.0158]} scale={0.0014} material={glint}>
              <sphereGeometry args={[1, 6, 4]} />
            </mesh>
            {/* relaxed upper lid with a lash line, as in the photos */}
            <mesh position={[0, 0.0068, 0.002]} scale={[0.0205, 0.0085, 0.0155]} material={skin}>
              <sphereGeometry args={[1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            <mesh position={[0, 0.0066, 0.0148]} rotation={[0, 0, 0]} scale={[0.0185, 0.0014, 0.0018]} material={lash}>
              <sphereGeometry args={[1, 12, 6]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
})
