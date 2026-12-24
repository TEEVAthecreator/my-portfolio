import { useEffect, useRef, useState } from 'react'
import { profile } from '../content'
import { CHRISTMAS } from './season'
import { SNOWMAN_X, Snowman, TREE_X, treeHeight } from './Christmas'
import { groundAt, VIEW } from './Wallpaper'

// The pixel-art TEVA. His head is his real headshot cut down to a handful of pixels, so it stays
// recognisable without ever looking uncanny; the body (jacket, jeans, sneakers) is drawn in code.
export const HEAD_W = 20
const BODY_H = 42
const W = 26

function withSantaHat(head: HTMLCanvasElement) {
  const w = head.width
  const rise = Math.round(w * 0.5) // rows above the hair
  const tall = rise + Math.round(w * 0.2) // the brim sits over the hair
  const brim = Math.round(w * 0.16)
  const c = document.createElement('canvas')
  c.width = w
  c.height = head.height + rise
  const ctx = c.getContext('2d')!
  ctx.drawImage(head, 0, rise)
  for (let y = 1; y < tall - brim; y++) {
    const f = y / (tall - brim)
    const l = Math.round(w * (0.66 - 0.56 * f))
    const r = Math.round(w * (0.8 + 0.1 * f))
    ctx.fillStyle = '#d3222a'
    ctx.fillRect(l, y, r - l, 1)
    ctx.fillStyle = '#9c1219'
    ctx.fillRect(r - Math.ceil(w * 0.08), y, Math.ceil(w * 0.08), 1)
  }
  ctx.fillStyle = '#fff'
  ctx.fillRect(Math.round(w * 0.04), tall - brim, Math.round(w * 0.92), brim)
  const pom = Math.round(w * 0.24)
  ctx.fillRect(w - pom, 0, pom, pom)
  return c
}

/** The headshot as a small posterised pixel canvas with the white background removed. */
export function usePixelHead(width = HEAD_W) {
  const [head, setHead] = useState<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      const [fx, fy, fw, fh] = profile.headCrop
      const h = Math.round((width * (fh * img.height)) / (fw * img.width))
      const c = document.createElement('canvas')
      c.width = width
      c.height = h
      const ctx = c.getContext('2d', { willReadFrequently: true })!
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, fx * img.width, fy * img.height, fw * img.width, fh * img.height, 0, 0, width, h)
      const d = ctx.getImageData(0, 0, width, h)
      // every pixel snaps to a small hand-picked palette: skin in three tones, hair, beard, lips
      const PALETTE = [
        [236, 192, 160],
        [214, 160, 124],
        [176, 120, 90],
        [128, 82, 60],
        [34, 24, 20],
        [66, 44, 34],
        [180, 104, 92],
      ]
      const solid = new Uint8Array(width * h)
      for (let i = 0; i < d.data.length; i += 4) {
        const [r, g, b] = [d.data[i], d.data[i + 1], d.data[i + 2]]
        if (r > 228 && g > 228 && b > 228) {
          d.data[i + 3] = 0 // studio background
          continue
        }
        solid[i / 4] = 1
        let best = PALETTE[0]
        let bd = Infinity
        for (const c of PALETTE) {
          const dist = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2
          if (dist < bd) (bd = dist), (best = c)
        }
        d.data.set(best, i)
      }
      // one-pixel dark outline, the pixel-art tell
      for (let p = 0; p < solid.length; p++) {
        if (solid[p]) continue
        const x = p % width
        const y = (p / width) | 0
        const near = (x > 0 && solid[p - 1]) || (x < width - 1 && solid[p + 1]) || (y > 0 && solid[p - width]) || (y < h - 1 && solid[p + width])
        if (near) d.data.set([27, 21, 18, 255], p * 4)
      }
      ctx.putImageData(d, 0, 0)
      setHead(CHRISTMAS ? withSantaHat(c) : c)
    }
    img.src = profile.portrait
  }, [width])
  return head
}

const C = {
  jacket: '#1c1d21',
  jacketHi: '#34363d',
  piping: '#e9e6dc',
  teal: '#2fb7a3',
  skin: '#d9a582',
  jeans: '#7297c9',
  jeansDark: '#5a7ab0',
  shoe: '#f2f1ec',
  sole: '#b9b7ad',
  lace: '#8d8b83',
}

type Pose = { phase: number; wave: number; bob: number; act?: 'pat' | 'climb'; t: number }

/** Draws the body below the head in pixel units; x grows to his left as seen by the viewer. */
function drawBody(ctx: CanvasRenderingContext2D, y0: number, { phase, wave, bob, act, t }: Pose) {
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  const swing = Math.round(2 * Math.sin(phase))
  const lift = Math.abs(swing) === 2 ? 1 : 0
  // neck
  px(11, y0, 4, 2, C.skin)
  // torso: black racing jacket, white piping at the shoulders, zipper, teal patch
  px(6, y0 + 2 + bob, 14, 21, C.jacket)
  px(6, y0 + 2 + bob, 14, 1, C.jacketHi)
  px(6, y0 + 3 + bob, 14, 1, C.piping)
  px(12, y0 + 3 + bob, 2, 19, C.jacketHi)
  px(15, y0 + 7 + bob, 2, 2, C.teal)
  px(8, y0 + 8 + bob, 3, 1, C.piping)
  // arms (viewer's left arm swings opposite to his right)
  const beat = Math.round(1.5 * Math.sin(t * 9))
  if (act === 'climb') {
    // hand over hand
    for (const [x, d] of [
      [3, beat],
      [20, -beat],
    ]) {
      px(x, y0 - 8 + d, 3, 14 - d, C.jacket)
      px(x, y0 - 10 + d, 3, 2, C.skin)
    }
  } else {
    px(3, y0 + 3 + bob, 3, 15 + (phase ? swing : 0), C.jacket)
    px(3, y0 + 18 + bob + (phase ? swing : 0), 3, 2, C.skin)
  }
  if (act === 'climb') {
    // both arms are drawn above
  } else if (act === 'pat') {
    px(18, y0 + 8 + beat, 6, 3, C.jacket)
    px(24, y0 + 8 + beat, 2, 3, C.skin)
  } else if (wave > 0) {
    const wobble = Math.round(Math.sin(wave * 14)) // hand swings side to side
    px(20, y0 + 3 + bob, 3, 6, C.jacket)
    px(21 + wobble, y0 - 8 + bob, 3, 11, C.jacket)
    px(21 + wobble, y0 - 10 + bob, 3, 2, C.skin)
  } else {
    px(20, y0 + 3 + bob, 3, 15 - (phase ? swing : 0), C.jacket)
    px(20, y0 + 18 + bob - (phase ? swing : 0), 3, 2, C.skin)
  }
  // jeans and sneakers, legs scissor while walking
  const legs =
    act === 'climb'
      ? [
          [7, 3 + 2 * beat],
          [13, 3 - 2 * beat],
        ]
      : [
          [7 + swing, lift && swing > 0 ? 1 : 0],
          [13 - swing, lift && swing < 0 ? 1 : 0],
        ]
  for (const [x, up] of legs) {
    px(x, y0 + 23, 6, 15 - up, C.jeans)
    px(x + 5, y0 + 23, 1, 15 - up, C.jeansDark)
    px(x - 1, y0 + 38 - up, 8, 3, C.shoe)
    px(x - 1, y0 + 41 - up, 8, 1, C.sole)
    px(x + 1, y0 + 39 - up, 3, 1, C.lace)
  }
}

type Props = { onClick: () => void; hint?: string; scale: number }

const MOUSE_REST = 3 // he stops waving at a cursor that has not moved for this many seconds
const CLIMB = { up: 2.6, top: 3, down: 0.9 }

export function PixelTeva({ onClick, hint, scale }: Props) {
  const head = usePixelHead()
  const box = useRef<HTMLButtonElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [hover, setHover] = useState(false)
  const [facing, setFacing] = useState(1)
  const state = useRef({ x: -1, dir: 1, target: -1, until: 0, mode: 'idle' as 'idle' | 'walk', wave: 0, moved: -99, job: 'wander' as 'wander' | 'build' | 'tree', at: 0, lift: 0 })
  const [stage, setStage] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 4 : 0))
  const stageRef = useRef(stage)
  const [proud, setProud] = useState(false)
  const hoverRef = useRef(false)
  hoverRef.current = hover
  const H = (head?.height ?? 30) + BODY_H

  useEffect(() => {
    if (!head) return
    const el = box.current!
    const ctx = canvas.current!.getContext('2d')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = performance.now()
    let phase = 0
    const s = state.current
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const parent = el.parentElement!
      const pw = parent.clientWidth
      const ph = parent.clientHeight
      if (s.x < 0) s.x = pw * 0.3
      const t = now / 1000
      const mouseActive = t - s.moved < MOUSE_REST
      let act: Pose['act']
      let onTree = false

      if (hoverRef.current && mouseActive) {
        onTree = s.lift > 0
        s.wave += dt
        s.mode = 'idle'
        s.until = t + 1
      } else {
        if (s.job !== 'tree' || !s.at) s.wave = 0
        const side = ((SNOWMAN_X / VIEW.w) * pw + 46 * scale) | 0 // beside the snowman, on his right
        const tree = (TREE_X / VIEW.w) * pw
        if (s.mode === 'idle' && !reduced && t > s.until) {
          // next thing to do: finish the snowman first, then wander at random with the odd climb
          s.job = !CHRISTMAS ? 'wander' : stageRef.current < 4 ? 'build' : s.job !== 'tree' && Math.random() < 0.35 ? 'tree' : 'wander'
          s.target = s.job === 'build' ? side : s.job === 'tree' ? tree : pw * (0.08 + Math.random() * 0.8)
          s.at = 0
          s.mode = 'walk'
        }
        if (s.mode === 'walk') {
          const dist = s.target - s.x
          if (Math.abs(dist) > 2) {
            const dir = Math.sign(dist)
            if (dir !== s.dir) setFacing((s.dir = dir))
            s.x += dir * Math.min(Math.abs(dist), (s.job === 'wander' ? 17 : 34) * scale * dt)
            phase += dt * (s.job === 'wander' ? 9 : 13)
          } else {
            s.at += dt
            let done = true
            if (s.job === 'build') {
              if (s.dir > 0) setFacing((s.dir = -1))
              act = 'pat'
              if (s.at > 1.5) {
                s.at = 0
                setStage(++stageRef.current)
              }
              done = stageRef.current >= 4
              if (done) {
                setProud(true)
                setTimeout(() => setProud(false), 5000)
              }
            } else if (s.job === 'tree') {
              const top = treeHeight(pw, ph) * 0.5
              const { up, top: stay, down } = CLIMB
              onTree = true
              done = s.at > up + stay + down
              if (s.at < up) {
                act = 'climb'
                s.lift = (top * s.at) / up
              } else if (s.at < up + stay) {
                s.lift = top
                s.wave += dt
              } else s.lift = top * Math.max(0, 1 - ((s.at - up - stay) / down) ** 2)
            }
            if (done) {
              s.mode = 'idle'
              s.until = t + (s.job === 'build' ? 4 : 1.5 + Math.random() * 3)
            }
          }
        }
      }
      if (!onTree) s.lift = Math.max(0, s.lift - 600 * dt) // called away mid-climb: drop back to the snow
      const walking = s.mode === 'walk' && !s.at && !(hoverRef.current && mouseActive)
      if (!walking) phase = 0
      const bob = walking ? 0 : Math.sin(t * 2.2) > 0 ? 1 : 0

      ctx.clearRect(0, 0, W, H)
      ctx.drawImage(head, (W - head.width) >> 1, bob)
      drawBody(ctx, head.height - 2, { phase: walking ? phase : 0, wave: s.wave, bob, act, t })

      const y = groundAt(s.x, pw, ph) - s.lift - H * scale + 2 * scale
      el.style.transform = `translate(${Math.round(s.x - (W * scale) / 2)}px, ${Math.round(y)}px)`
      raf = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') s.moved = performance.now() / 1000
    }
    addEventListener('pointermove', onMove)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
    }
  }, [head, scale, H])

  return (
    <>
      {CHRISTMAS && <Snowman stage={stage} height={62 * scale} />}
    <button
      ref={box}
      onClick={onClick}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHover(true)}
      onBlur={() => setHover(false)}
      aria-label="TEVA, pixel version. Opens About me."
      className="absolute left-0 top-0 block cursor-pointer rounded-sm"
      style={{ width: W * scale, height: H * scale }}
    >
      <canvas
        ref={canvas}
        width={W}
        height={H}
        className="pixelated block"
        style={{ width: W * scale, height: H * scale, transform: facing < 0 ? 'scaleX(-1)' : undefined }}
      />
      {(hover || proud || hint) && (
        <span
          role="status"
          className="absolute bottom-full left-1/2 mb-2 w-max max-w-[220px] -translate-x-1/2 rounded border border-ink/70 bg-paper px-2.5 py-1.5 text-left font-pixel text-[14px] leading-tight text-ink shadow-[2px_2px_0_rgba(0,0,0,0.35)]"
        >
          {hover ? 'Hey, I’m TEVA. Click me!' : proud ? 'Done! Meet my snowman.' : hint}
          <span className="absolute left-1/2 top-full -ml-1.5 border-[6px] border-transparent border-t-ink/70" aria-hidden />
        </span>
      )}
    </button>
    </>
  )
}
