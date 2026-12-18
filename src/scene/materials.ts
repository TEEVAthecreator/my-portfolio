import * as THREE from 'three'
import { experience, visibleProjects as projects } from '../content'

// Canvas text needs the web fonts in memory before anything is painted.
await Promise.all(
  ['400 64px "Young Serif"', '400 32px "Geist Mono Variable"', '600 32px "Geist Mono Variable"'].map((f) =>
    document.fonts.load(f),
  ),
)

export const C = {
  forest: '#263B32',
  navy: '#171A23',
  walnut: '#674832',
  cream: '#D9C69A',
  amber: '#D69A60',
  sage: '#8DAB91',
}

// Seeded so the room looks the same on every visit.
function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

export function canvasTexture(w: number, h: number, paint: Paint, repeat?: [number, number]) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!, w, h)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(...repeat)
  }
  return tex
}

function grain(ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, rand: () => number, lines = 90) {
  for (let i = 0; i < lines; i++) {
    const y = y0 + rand() * h
    ctx.strokeStyle = rand() < 0.55 ? '#2a1a10' : '#a07a58'
    ctx.globalAlpha = 0.05 + rand() * 0.12
    ctx.lineWidth = 0.6 + rand() * 2.2
    const amp = 1 + rand() * 4
    const freq = 0.006 + rand() * 0.02
    const ph = rand() * 6
    ctx.beginPath()
    for (let x = x0; x <= x0 + w; x += 6) ctx.lineTo(x, y + Math.sin(x * freq + ph) * amp)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

const woodTex = canvasTexture(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#6e4d36'
  ctx.fillRect(0, 0, w, h)
  grain(ctx, 0, 0, w, h, rng(7), 260)
})

const floorTex = canvasTexture(
  1024,
  1024,
  (ctx, w, h) => {
    const rand = rng(11)
    const rows = 16
    const ph = h / rows
    for (let r = 0; r < rows; r++) {
      let x = -rand() * 400
      while (x < w) {
        const len = 260 + rand() * 340
        const tone = 0.85 + rand() * 0.25
        ctx.fillStyle = `rgb(${92 * tone},${63 * tone},${43 * tone})`
        ctx.fillRect(x, r * ph, len, ph)
        ctx.save()
        ctx.beginPath()
        ctx.rect(x, r * ph, len, ph)
        ctx.clip()
        grain(ctx, x, r * ph, len, ph, rand, 14)
        ctx.restore()
        ctx.fillStyle = 'rgba(20,12,8,0.55)'
        ctx.fillRect(x, r * ph, 2, ph)
        x += len
      }
      ctx.fillStyle = 'rgba(20,12,8,0.6)'
      ctx.fillRect(0, r * ph, w, 2)
    }
  },
  [3, 2.4],
)

const wallTex = canvasTexture(
  256,
  256,
  (ctx, w, h) => {
    ctx.fillStyle = C.forest
    ctx.fillRect(0, 0, w, h)
    const rand = rng(3)
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = rand() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.025)'
      ctx.fillRect(rand() * w, rand() * h, 2, 2)
    }
    // faint mid-century pinstripe wallpaper
    ctx.fillStyle = 'rgba(141,171,145,0.05)'
    for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 3, h)
  },
  [6, 3],
)

const denimTex = canvasTexture(
  128,
  128,
  (ctx, w, h) => {
    ctx.fillStyle = '#5b7fb4'
    ctx.fillRect(0, 0, w, h)
    const rand = rng(5)
    ctx.lineWidth = 1
    for (let i = -h; i < w; i += 3) {
      ctx.strokeStyle = rand() < 0.5 ? 'rgba(30,40,70,0.25)' : 'rgba(255,255,255,0.12)'
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i + h, h)
      ctx.stroke()
    }
  },
  [3, 3],
)

const rugTex = canvasTexture(1024, 720, (ctx, w, h) => {
  ctx.fillStyle = '#2b2a35'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = C.cream
  ctx.lineWidth = 14
  ctx.strokeRect(34, 34, w - 68, h - 68)
  ctx.lineWidth = 4
  ctx.strokeRect(64, 64, w - 128, h - 128)
  const colors = [C.amber, C.sage, '#a8573a', C.cream]
  let i = 0
  for (let y = 130; y < h - 100; y += 92) {
    for (let x = 130; x < w - 100; x += 92) {
      ctx.fillStyle = colors[i++ % colors.length]
      ctx.beginPath()
      ctx.moveTo(x, y - 30)
      ctx.lineTo(x + 30, y)
      ctx.lineTo(x, y + 30)
      ctx.lineTo(x - 30, y)
      ctx.closePath()
      ctx.globalAlpha = 0.75
      ctx.fill()
    }
    i++
  }
  ctx.globalAlpha = 1
  const rand = rng(9)
  for (let k = 0; k < 9000; k++) {
    ctx.fillStyle = `rgba(0,0,0,${rand() * 0.12})`
    ctx.fillRect(rand() * w, rand() * h, 2, 2)
  }
})

// ---------- posters, screens and labels ----------

function pixelText(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, scale: number, color: string) {
  const small = document.createElement('canvas')
  small.width = 120
  small.height = 16
  const s = small.getContext('2d')!
  s.font = '500 13px "Geist Mono Variable"'
  s.textAlign = 'center'
  s.textBaseline = 'middle'
  s.fillStyle = color
  s.fillText(text, 60, 8)
  // crush antialiasing into hard pixels
  const img = s.getImageData(0, 0, 120, 16)
  for (let p = 3; p < img.data.length; p += 4) img.data[p] = img.data[p] > 110 ? 255 : 0
  s.putImageData(img, 0, 0)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(small, cx - 60 * scale, cy - 8 * scale, 120 * scale, 16 * scale)
  ctx.imageSmoothingEnabled = true
}

const CONTROLLER = [
  '....XXXXXXXXXX....',
  '..XXXXXXXXXXXXXX..',
  '.XXX.XXXXXXXXXXXX.',
  'XX...XXXXXXXX.XXXX',
  'XXX.XXXXXXX.XX.XXX',
  'XXXXXXXXXXXXX.XXXX',
  'XXXXXXXXXXXXXXXXXX',
  'XXXXX........XXXXX',
  '.XXX..........XXX.',
]

export const posterGameOn = canvasTexture(480, 640, (ctx, w, h) => {
  ctx.fillStyle = C.navy
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = C.cream
  ctx.lineWidth = 6
  ctx.strokeRect(22, 22, w - 44, h - 44)
  pixelText(ctx, 'GAME', w / 2, 150, 7, C.cream)
  pixelText(ctx, 'ON', w / 2, 270, 7, C.cream)
  const px = 16
  const ox = w / 2 - (CONTROLLER[0].length * px) / 2
  CONTROLLER.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === 'X') {
        ctx.fillStyle = C.cream
        ctx.fillRect(ox + x * px, 380 + y * px, px - 1, px - 1)
      }
    }),
  )
  ctx.fillStyle = C.amber
  ctx.fillRect(ox + 13 * px, 380 + 4 * px, px - 1, px - 1)
})

export const posterMoon = canvasTexture(480, 640, (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#11141c')
  sky.addColorStop(1, '#2c3a45')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  const rand = rng(21)
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(217,198,154,${0.3 + rand() * 0.6})`
    ctx.fillRect(rand() * w, rand() * h * 0.6, 2, 2)
  }
  ctx.fillStyle = '#e9dcb8'
  ctx.beginPath()
  ctx.arc(w * 0.62, h * 0.27, 62, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(103,72,50,0.18)'
  ;[
    [0.58, 0.24, 12],
    [0.66, 0.3, 9],
    [0.6, 0.31, 6],
  ].forEach(([x, y, r]) => {
    ctx.beginPath()
    ctx.arc(w * x, h * y, r, 0, Math.PI * 2)
    ctx.fill()
  })
  const ridge = (base: number, peak: number, color: string, seed: number) => {
    const r = rng(seed)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (let x = 0; x <= w; x += 40) ctx.lineTo(x, base - r() * peak)
    ctx.lineTo(w, h)
    ctx.fill()
  }
  ridge(h * 0.62, 150, '#4b5d63', 2)
  ridge(h * 0.72, 120, '#33483f', 4)
  ridge(h * 0.84, 90, C.forest, 6)
  ctx.fillStyle = C.cream
  ctx.font = '400 40px "Young Serif"'
  ctx.textAlign = 'center'
  ctx.fillText('Explore.', w / 2, h - 52)
})

export const posterMotto = canvasTexture(560, 760, (ctx, w, h) => {
  ctx.fillStyle = '#1d2a25'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = C.cream
  ctx.font = '400 92px "Young Serif"'
  ;['Predict.', 'Build.', 'Explore.'].forEach((t, i) => ctx.fillText(t, 52, 190 + i * 118))
  ctx.fillStyle = C.amber
  ctx.fillRect(52, 560, 90, 6)
  ctx.fillStyle = C.cream
  ctx.font = '500 52px "Geist Mono Variable"'
  ctx.fillText('TEVA//', 52, 660)
})

function frameArt(kind: 'atom' | 'network' | 'cap', label: string, sub: string) {
  return canvasTexture(480, 600, (ctx, w, h) => {
    ctx.fillStyle = '#e4d6b0'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = C.navy
    ctx.fillStyle = C.navy
    ctx.lineWidth = 4
    const cx = w / 2
    const cy = h * 0.4
    if (kind === 'atom') {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath()
        ctx.ellipse(cx, cy, 150, 52, (i * Math.PI) / 3, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.fillStyle = C.amber
      ctx.beginPath()
      ctx.arc(cx, cy, 22, 0, Math.PI * 2)
      ctx.fill()
    } else if (kind === 'cap') {
      // mortarboard with a tassel
      ctx.beginPath()
      ctx.moveTo(cx, cy - 80)
      ctx.lineTo(cx + 150, cy - 25)
      ctx.lineTo(cx, cy + 30)
      ctx.lineTo(cx - 150, cy - 25)
      ctx.closePath()
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx - 85, cy + 5)
      ctx.lineTo(cx - 85, cy + 70)
      ctx.quadraticCurveTo(cx, cy + 110, cx + 85, cy + 70)
      ctx.lineTo(cx + 85, cy + 5)
      ctx.stroke()
      ctx.strokeStyle = C.amber
      ctx.beginPath()
      ctx.moveTo(cx, cy - 25)
      ctx.lineTo(cx + 120, cy - 5)
      ctx.lineTo(cx + 120, cy + 75)
      ctx.stroke()
      ctx.fillStyle = C.amber
      ctx.fillRect(cx + 110, cy + 75, 20, 34)
    } else {
      const r = rng(31)
      const nodes = Array.from({ length: 9 }, (_, i) => [cx + Math.cos(i * 0.7) * (60 + r() * 100), cy + Math.sin(i * 1.3) * (50 + r() * 70)])
      ctx.lineWidth = 3
      nodes.forEach((a, i) =>
        nodes.slice(i + 1, i + 3).forEach((b) => {
          ctx.beginPath()
          ctx.moveTo(a[0], a[1])
          ctx.lineTo(b[0], b[1])
          ctx.stroke()
        }),
      )
      nodes.forEach(([x, y], i) => {
        ctx.fillStyle = i % 3 === 0 ? C.amber : C.navy
        ctx.beginPath()
        ctx.arc(x, y, i % 3 === 0 ? 14 : 9, 0, Math.PI * 2)
        ctx.fill()
      })
    }
    ctx.fillStyle = C.navy
    ctx.textAlign = 'center'
    ctx.font = '400 40px "Young Serif"'
    ctx.fillText(label, cx, h * 0.8)
    ctx.font = '400 22px "Geist Mono Variable"'
    ctx.fillStyle = C.walnut
    ctx.fillText(sub, cx, h * 0.88)
  })
}

export const frameTextures = experience.map((m) => frameArt(m.art, m.short, m.kind.toLowerCase()))

export const screenMain = canvasTexture(1024, 576, (ctx, w, h) => {
  ctx.fillStyle = '#12161d'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#1d2a25'
  ctx.fillRect(0, 0, w, 36)
  ctx.fillStyle = C.sage
  ctx.font = '400 18px "Geist Mono Variable"'
  ctx.fillText('teva@studio: ~/projects', 18, 24)
  ctx.fillStyle = C.cream
  ctx.font = '500 88px "Geist Mono Variable"'
  ctx.fillText('TEVA//', 70, 190)
  ctx.font = '400 30px "Geist Mono Variable"'
  ctx.fillStyle = C.sage
  ctx.fillText('> open a folder', 74, 250)
  projects.slice(0, 4).forEach((p, i) => {
    const x = 74 + i * 220
    const y = 330
    ctx.fillStyle = C.amber
    ctx.fillRect(x, y, 70, 12)
    ctx.fillRect(x, y + 10, 130, 86)
    ctx.fillStyle = C.cream
    ctx.font = '400 20px "Geist Mono Variable"'
    ctx.fillText(p.name.length > 16 ? p.name.slice(0, 15) + '…' : p.name, x, y + 130)
  })
})

export const screenCode = canvasTexture(400, 700, (ctx, w, h) => {
  ctx.fillStyle = '#12161d'
  ctx.fillRect(0, 0, w, h)
  const rand = rng(41)
  const cols = [C.sage, C.amber, C.cream, '#7f8aa3']
  for (let y = 30, i = 1; y < h - 20; y += 22, i++) {
    ctx.fillStyle = '#3a4250'
    ctx.font = '400 13px "Geist Mono Variable"'
    ctx.fillText(String(i).padStart(2, ' '), 10, y + 4)
    let x = 44 + Math.floor(rand() * 3) * 18
    const n = 1 + Math.floor(rand() * 4)
    for (let k = 0; k < n; k++) {
      const len = 20 + rand() * 80
      ctx.fillStyle = cols[Math.floor(rand() * cols.length)]
      ctx.globalAlpha = 0.85
      ctx.fillRect(x, y - 6, len, 9)
      x += len + 10
    }
  }
  ctx.globalAlpha = 1
})

export const screenCRT = canvasTexture(320, 256, (ctx, w, h) => {
  ctx.fillStyle = '#0c1a12'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#7fe0a0'
  ctx.font = '400 20px "Geist Mono Variable"'
  ;['TEVA OS 1.0', 'READY.', '', '> RUN WORLD', '_'].forEach((t, i) => ctx.fillText(t, 20, 40 + i * 30))
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 2)
})

export const phoneScreen = canvasTexture(256, 512, (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#263B32')
  g.addColorStop(1, '#171A23')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = C.cream
  ctx.textAlign = 'center'
  ctx.font = '400 64px "Young Serif"'
  ctx.fillText('21:47', w / 2, 150)
  ctx.font = '400 20px "Geist Mono Variable"'
  ctx.fillText('TEVA//', w / 2, 190)
  ctx.fillStyle = 'rgba(217,198,154,0.16)'
  ctx.fillRect(24, 300, w - 48, 70)
  ctx.fillStyle = C.cream
  ctx.font = '400 18px "Geist Mono Variable"'
  ctx.fillText('tap to say hi', w / 2, 342)
})

export const mugPrint = canvasTexture(512, 128, (ctx, w, h) => {
  ctx.fillStyle = '#1b1d24'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = C.cream
  ctx.font = '500 60px "Geist Mono Variable"'
  ctx.textAlign = 'center'
  ctx.fillText('T//', w * 0.25, h * 0.68)
})

function brassPlate(text: string, w: number, h: number, size: number) {
  return canvasTexture(w, h, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#b98f4c')
    g.addColorStop(0.5, '#e0c07e')
    g.addColorStop(1, '#a37a3c')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(60,40,15,0.6)'
    ctx.lineWidth = 4
    ctx.strokeRect(8, 8, w - 16, h - 16)
    ctx.fillStyle = '#3a2a14'
    ctx.font = `500 ${size}px "Geist Mono Variable"`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, w / 2, h / 2 + 2)
  })
}

export const plaqueTex = brassPlate('TEVA//', 256, 96, 44)
export const basePlateTex = brassPlate("TEVA'S WORLD  ·  TEVA//", 1024, 96, 40)

export function spineTex(title: string, color: string, ink: string) {
  return canvasTexture(96, 512, (ctx, w, h) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = ink
    ctx.globalAlpha = 0.6
    ctx.fillRect(0, 30, w, 5)
    ctx.fillRect(0, h - 35, w, 5)
    ctx.globalAlpha = 1
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.font = `400 ${title.length > 14 ? 24 : 30}px "Young Serif"`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(title, 0, 0)
    ctx.restore()
  })
}

export const skyTex = canvasTexture(1024, 768, (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#0e1220')
  g.addColorStop(0.55, '#2a3150')
  g.addColorStop(0.8, '#5d4b5e')
  g.addColorStop(1, '#b0745a')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const rand = rng(51)
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(255,240,210,${0.2 + rand() * 0.7})`
    ctx.fillRect(rand() * w, rand() * h * 0.5, 2, 2)
  }
  ctx.fillStyle = '#f3e6c4'
  ctx.beginPath()
  ctx.arc(w * 0.7, h * 0.2, 34, 0, Math.PI * 2)
  ctx.fill()
  // Cairo skyline at dusk
  let x = 0
  while (x < w) {
    const bw = 30 + rand() * 70
    const bh = 60 + rand() * 170
    ctx.fillStyle = '#141620'
    ctx.fillRect(x, h - bh, bw, bh)
    for (let wy = h - bh + 12; wy < h - 8; wy += 16)
      for (let wx = x + 6; wx < x + bw - 8; wx += 12)
        if (rand() < 0.28) {
          ctx.fillStyle = rand() < 0.7 ? '#e7b36a' : '#f3e1b0'
          ctx.fillRect(wx, wy, 5, 7)
        }
    x += bw + 2
  }
  // minaret silhouette
  ctx.fillStyle = '#141620'
  ctx.fillRect(w * 0.3, h - 300, 16, 300)
  ctx.beginPath()
  ctx.moveTo(w * 0.3 - 4, h - 300)
  ctx.lineTo(w * 0.3 + 8, h - 345)
  ctx.lineTo(w * 0.3 + 20, h - 300)
  ctx.fill()
})

export const patchTex = canvasTexture(256, 96, (ctx, w, h) => {
  ctx.fillStyle = '#1c1d21'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#ece6d6'
  ctx.font = '500 50px "Geist Mono Variable"'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('TEVA//', w / 2, h / 2 + 2)
})

// ---------- materials ----------

const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p)

export const M = {
  walnut: std({ map: woodTex, roughness: 0.5 }),
  walnutDark: std({ map: woodTex, color: '#8d7563', roughness: 0.55 }),
  floor: std({ map: floorTex, roughness: 0.42 }),
  wall: std({ map: wallTex, roughness: 0.92 }),
  base: std({ color: '#2a1d15', roughness: 0.7 }),
  creamPaint: std({ color: '#cbb88d', roughness: 0.6 }),
  brass: std({ color: '#c9a25a', metalness: 1, roughness: 0.32 }),
  blackMetal: std({ color: '#1c1e23', metalness: 0.6, roughness: 0.38 }),
  bezel: std({ color: '#16181d', roughness: 0.35, metalness: 0.2 }),
  leatherBlack: std({ color: '#24201f', roughness: 0.48 }),
  velvetAmber: std({ color: '#a8682f', roughness: 0.85 }),
  sageFabric: std({ color: '#7d9a80', roughness: 0.95, side: THREE.DoubleSide }),
  ceramic: std({ color: '#e5dbc2', roughness: 0.35 }),
  navyCeramic: std({ color: '#232838', roughness: 0.35 }),
  leaf: std({ color: '#3d6b48', roughness: 0.7, side: THREE.DoubleSide }),
  leafDark: std({ color: '#2b5236', roughness: 0.7, side: THREE.DoubleSide }),
  soil: std({ color: '#2a1f17', roughness: 1 }),
  glass: std({ color: '#9fb4c8', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.12 }),
  beige: std({ color: '#cfc3a4', roughness: 0.6 }),
  rug: std({ map: rugTex, roughness: 1 }),
  forestMetal: std({ color: '#2f4a3e', metalness: 0.5, roughness: 0.4, side: THREE.DoubleSide }),
  forestFabric: std({ color: C.forest, roughness: 0.9 }),
  amberPaint: std({ color: C.amber, roughness: 0.5 }),
  doorPaint: std({ color: '#22283a', roughness: 0.55 }),
  doorPanel: std({ color: '#1c2131', roughness: 0.6 }),
  hall: std({ color: '#3a2c22', roughness: 0.9 }),
  hallGlow: new THREE.MeshBasicMaterial({ color: new THREE.Color('#e0a468').multiplyScalar(0.9), toneMapped: false }),
  shadeGlow: new THREE.MeshBasicMaterial({ color: new THREE.Color('#e9b574').multiplyScalar(1.05), toneMapped: false, side: THREE.DoubleSide }),
  bulb: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd9a0').multiplyScalar(6), toneMapped: false }),
  warmGlow: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb46a').multiplyScalar(2.2), toneMapped: false }),
  screen: (map: THREE.Texture, boost = 1.6) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1, 1, 1).multiplyScalar(boost), toneMapped: false }),
  print: (map: THREE.Texture, roughness = 0.75) => std({ map, roughness }),

  // character
  skin: std({ color: '#c29882', roughness: 0.6 }),
  lips: std({ color: '#9a6058', roughness: 0.5 }),
  hair: std({ color: '#16100d', roughness: 0.85 }),
  fade: std({ color: '#3b2c24', roughness: 0.9 }),
  eyeWhite: std({ color: '#ece6dc', roughness: 0.2 }),
  iris: std({ color: '#2a1a12', roughness: 0.15 }),
  jacket: std({ color: '#1c1d21', roughness: 0.62 }),
  piping: std({ color: '#ece6d6', roughness: 0.6 }),
  hood: std({ color: '#26272c', roughness: 0.9 }),
  watch: std({ color: '#0f1013', roughness: 0.25, metalness: 0.4 }),
  denim: std({ map: denimTex, roughness: 0.95 }),
  sneaker: std({ color: '#e6e2da', roughness: 0.7 }),
  sneakerAccent: std({ color: '#6b6a46', roughness: 0.7 }),
  sole: std({ color: '#c9c1b2', roughness: 0.8 }),
  patch: std({ map: patchTex, roughness: 0.8 }),
}
