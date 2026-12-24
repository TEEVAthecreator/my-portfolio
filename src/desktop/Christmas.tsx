import { useEffect, useRef } from 'react'
import { useTheme } from './theme'
import { hillBack, hillFront, hillMid, VIEW } from './Wallpaper'

const BULBS = ['#ff4d4d', '#ffd23f', '#4dd964', '#4da6ff', '#ff7ad9']
const twinkle = (i: number) => ({ animation: `twinkle 1.6s ease-in-out ${-(i % 5) * 0.32}s infinite` })

// Where the props stand along the front hill, in wallpaper units.
export const TREE_X = 780
export const SNOWMAN_X = 235
export const treeHeight = (w: number, h: number) => Math.min(h * 0.4, w * 0.6)
const onHill = (x: number) => ({ left: `${(x / VIEW.w) * 100}%`, top: `${(hillFront(x) / VIEW.h) * 100}%`, transform: 'translate(-50%, -95%)' })

// One layer of fir branches: a triangle with a drooping, jagged hem.
function tier(top: number, hem: number, half: number) {
  const n = 8
  let d = `M100 ${top} Q${100 + half * 0.35} ${top + (hem - top) * 0.6} ${100 + half} ${hem}`
  for (let i = 1; i <= n; i++) {
    const x = 100 + half - (2 * half * i) / n
    d += ` Q${x + half / n} ${hem + 13} ${x} ${hem + (i === n ? 0 : 3)}`
  }
  return d + ` Q${100 - half * 0.35} ${top + (hem - top) * 0.6} 100 ${top}Z`
}
const TIERS = [
  [148, 252, 88],
  [104, 198, 70],
  [62, 144, 52],
  [26, 92, 34],
]

export function Christmas() {
  return (
    <>
      <svg className="absolute inset-x-0 top-0 h-6 w-full">
        <defs>
          <pattern id="lights" width="200" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 2Q50 20 100 2Q150 20 200 2" fill="none" stroke="#1f3b25" strokeWidth="2" />
            {BULBS.map((c, i) => {
              const x = 20 + i * 40
              const t = (x % 100) / 100
              return <ellipse key={c} cx={x} cy={2 + 36 * t * (1 - t) + 5} rx="3.5" ry="5" fill={c} style={twinkle(i)} />
            })}
          </pattern>
        </defs>
        <rect width="100%" height="24" fill="url(#lights)" />
      </svg>

      <svg viewBox="0 0 200 290" className="absolute" style={{ ...onHill(TREE_X), height: 'min(40%, 60vw)', overflow: 'visible' }}>
        <defs>
          <linearGradient id="fir" x1="0" x2="1">
            <stop offset="0" stopColor="#0d3b20" />
            <stop offset="0.6" stopColor="#1f6b38" />
            <stop offset="1" stopColor="#2f8a4a" />
          </linearGradient>
          <radialGradient id="glow">
            <stop offset="0" stopColor="#fff3b0" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ffd23f" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="96" cy="278" rx="72" ry="9" fill="#2a4378" opacity="0.28" />
        <path d="M90 245h20l4 34H86z" fill="#5a3a20" />
        {TIERS.map(([top, hem, half]) => (
          <g key={top}>
            <path d={tier(top, hem, half)} fill="url(#fir)" />
            {/* snow resting on the outer branches */}
            <path d={`M${100 - half * 0.98} ${hem}Q${100 - half * 0.5} ${hem - 24} ${100 - half * 0.28} ${hem - 38}Q${100 - half * 0.42} ${hem - 8} ${100 - half * 0.98} ${hem}Z`} fill="#dfeafb" />
            <path d={`M${100 + half * 0.98} ${hem}Q${100 + half * 0.5} ${hem - 26} ${100 + half * 0.22} ${hem - 44}Q${100 + half * 0.36} ${hem - 6} ${100 + half * 0.98} ${hem}Z`} fill="#fff" />
          </g>
        ))}
        {[[100, 76], [88, 98], [116, 112], [98, 130], [72, 146], [128, 150], [104, 172], [80, 186], [136, 196], [58, 204], [112, 214], [86, 234], [140, 238], [54, 250], [112, 254]].map(([x, y], i) => (
          <g key={i} style={twinkle(i)}>
            <circle cx={x} cy={y} r="10" fill={BULBS[i % 5]} opacity="0.3" />
            <circle cx={x} cy={y} r="4.6" fill={BULBS[i % 5]} />
            <circle cx={x - 1.4} cy={y - 1.6} r="1.3" fill="#fff" />
          </g>
        ))}
        <circle cx="100" cy="22" r="30" fill="url(#glow)" style={twinkle(2)} />
        <path d="M100 4l5.3 11.6 12.7 1.5-9.4 8.6 2.5 12.5L100 32l-11.1 6.2 2.5-12.5-9.4-8.6 12.7-1.5z" fill="#ffd23f" />
      </svg>
    </>
  )
}

/** Built one piece at a time: 1 base, 2 body, 3 head, 4 face, hat, scarf and arms. */
export function Snowman({ stage, height }: { stage: number; height: number }) {
  const part = (n: number) => ({
    transform: `scale(${stage >= n ? 1 : 0})`,
    transformBox: 'fill-box' as const,
    transformOrigin: '50% 100%',
    transition: 'transform 1.2s ease-out',
  })
  return (
    <svg viewBox="0 0 110 140" className="pointer-events-none absolute dark:brightness-[0.78]" style={{ ...onHill(SNOWMAN_X), height }} aria-hidden>
      <defs>
        <radialGradient id="ball" cx="0.66" cy="0.26" r="0.85">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.45" stopColor="#eef4fc" />
          <stop offset="0.8" stopColor="#b9cde8" />
          <stop offset="1" stopColor="#8ba6cf" />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="133" rx="42" ry="6" fill="#2a4378" opacity="0.3" style={part(1)} />
      <ellipse cx="55" cy="106" rx="32" ry="29" fill="url(#ball)" style={part(1)} />
      <circle cx="55" cy="68" r="22" fill="url(#ball)" style={part(2)} />
      <circle cx="55" cy="38" r="16" fill="url(#ball)" style={part(3)} />
      <g style={{ opacity: stage >= 4 ? 1 : 0, transition: 'opacity .5s' }}>
        <path d="M35 66L10 50M18 55l-3-10M18 55l-10 2M75 66l24-18M91 54l1-11M91 54l10 1" fill="none" stroke="#5a3a20" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M41 49q14 8 28 0l1 6q-15 8-30 0zM62 54l9 2 2 19-8 1z" fill="#cf2630" />
        <g fill="#22242b">
          <circle cx="50" cy="35" r="2" />
          <circle cx="62" cy="35" r="2" />
          <circle cx="56" cy="66" r="2" />
          <circle cx="56" cy="76" r="2" />
          <path d="M38 24q17 6 34 0l1 4q-18 6-36 0zM43 5q12-3 24 0v20q-12 4-24 0z" />
        </g>
        <path d="M43 19q12 4 24 0v5q-12 4-24 0z" fill="#cf2630" />
        <path d="M56 38l17 4-17 2z" fill="#ef8a2c" />
        <path d="M50 46q6 4 11 0" fill="none" stroke="#22242b" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  )
}

// ---------- snow-covered hills: a small lit height-field, painted once per theme

const hash = (x: number, y: number) => {
  const h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263)
  return ((Math.imul(h ^ (h >>> 13), 1274126177) ^ (h >>> 16)) >>> 0) / 4294967296
}
function noise(x: number, y: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = (x - xi) ** 2 * (3 - 2 * (x - xi))
  const v = (y - yi) ** 2 * (3 - 2 * (y - yi))
  const top = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u
  const low = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u
  return top * (1 - v) + low * v
}

const TONE = {
  light: { lit: [255, 255, 255], shade: [142, 172, 214], haze: [190, 219, 245] },
  dark: { lit: [188, 203, 244], shade: [58, 74, 132], haze: [48, 63, 118] },
}
const HILLS = [hillFront, hillMid, hillBack]

function paintSnow(ctx: CanvasRenderingContext2D, w: number, h: number, theme: 'light' | 'dark') {
  const { lit, shade, haze } = TONE[theme]
  const img = ctx.createImageData(w, h)
  const aspect = ((w / h) * VIEW.h) / VIEW.w // keeps drifts lying flat on tall phone screens
  for (let px = 0; px < w; px++) {
    const x = (px / w) * VIEW.w
    const ridges = HILLS.map((f) => f(x))
    const slopes = HILLS.map((f) => f(x + 2) - f(x - 2)) // positive falls away to the right, toward the light
    for (let py = Math.floor((Math.min(...ridges) / VIEW.h) * h); py < h; py++) {
      const y = ((py + 1) / h) * VIEW.h
      const k = ridges.findIndex((r) => y > r)
      if (k < 0) continue
      const depth = y - ridges[k]
      const size = 1 + k * 0.35 // drifts look smaller further away
      // wind-blown drifts: long across, short down; their left-right difference is the lighting
      const drift = (dx: number) => noise(((x * aspect + dx) * size) / 130 + k * 9 + depth / 90, (depth * size) / 34) + 0.22 * noise(((x * aspect + dx) * size) / 48, (depth * size) / 15 + 40)
      let l = 0.7 + slopes[k] * 0.13 * Math.exp(-depth / 90) + (drift(-7) - drift(7)) * (k ? 0.55 : 1.1)
      l += 0.3 * Math.exp(-depth / 4) - depth / 620
      const front = k > 0 ? ridges[k - 1] - y : 99
      if (front > 0) l -= 0.22 * Math.exp(-front / 22) // hollow in front of the next hill
      const grain = hash(px, py)
      l += (grain - 0.5) * 0.05
      if (k === 0 && grain > 0.9985) l = 1.3 // glints
      l = Math.min(1, Math.max(0, l))
      const far = k * 0.24
      const o = (py * w + px) * 4
      for (let c = 0; c < 3; c++) img.data[o + c] = (shade[c] + (lit[c] - shade[c]) * l) * (1 - far) + haze[c] * far
      img.data[o + 3] = Math.min(1, (depth * h) / VIEW.h) * 255
      // soften the ridge against the hill behind it, not against the sky
      if (k < 2 && ridges.slice(k + 1).some((r) => y > r)) img.data[o + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
}

const painted = new Map<string, HTMLCanvasElement>() // login and desktop share the same painting

export function SnowHills() {
  const theme = useTheme()
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    // shortcut: painted at the size the page opened with and stretched after a resize; repaint on resize if it ever looks soft
    let src = painted.get(theme)
    if (!src) {
      src = document.createElement('canvas')
      src.width = Math.min(1500, innerWidth)
      src.height = Math.min(900, innerHeight)
      paintSnow(src.getContext('2d')!, src.width, src.height, theme)
      painted.set(theme, src)
    }
    const c = ref.current!
    c.width = src.width
    c.height = src.height
    c.getContext('2d')!.drawImage(src, 0, 0)
  }, [theme])
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />
}

/** Falling snow: soft flakes at different distances; near ones are bigger, faster and blurrier. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = ref.current!
    const ctx = c.getContext('2d')!
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 32
    const sc = sprite.getContext('2d')!
    const g = sc.createRadialGradient(16, 16, 0, 16, 16, 16)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.4, 'rgba(255,255,255,.85)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    sc.fillStyle = g
    sc.fillRect(0, 0, 32, 32)

    let w = 0
    let h = 0
    const fit = () => {
      const dpr = Math.min(2, devicePixelRatio)
      w = c.clientWidth
      h = c.clientHeight
      c.width = w * dpr
      c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    fit()
    const flakes = Array.from({ length: Math.min(220, 70 + w / 8) }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() ** 2.2, p: Math.random() * 7 }))
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      const wind = 14 + 12 * Math.sin(t / 7) + 7 * Math.sin(t / 2.9)
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        const near = 0.3 + f.z
        f.y += (near * 62 * dt) / h
        f.x += ((wind * near + Math.sin(t * (0.7 + f.z) + f.p) * 13) * dt) / w
        if (f.y > 1.03) (f.y = -0.03), (f.x = Math.random())
        if (f.x > 1.03) f.x -= 1.06
        const d = 2.6 + f.z * 9
        ctx.globalAlpha = f.z > 0.75 ? 0.5 : 0.55 + f.z * 0.4
        ctx.drawImage(sprite, f.x * w - d / 2, f.y * h - d / 2, d, d)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    addEventListener('resize', fit)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', fit)
    }
  }, [])
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" />
}
