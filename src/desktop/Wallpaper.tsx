import { Christmas, Snow } from './Christmas'
import { CHRISTMAS } from './season'
import { useTheme } from './theme'

// Sky, sun or moon, drifting clouds and rolling hills, drawn fresh as SVG. The front hill's curve is
// shared with the pixel character so he can walk along it.
export const VIEW = { w: 1000, h: 600 }

export const hillFront = (x: number) => 452 - 52 * Math.sin(x / 150 + 0.6) - 24 * Math.sin(x / 61 + 2) - 9 * Math.sin(x / 23)
const hillMid = (x: number) => 410 - 60 * Math.sin(x / 210 + 2.4) - 18 * Math.sin(x / 83 + 1)
const hillBack = (x: number) => 372 - 70 * Math.sin(x / 300 + 4.2) - 14 * Math.sin(x / 120)

/** Screen y of the front hill ridge at screen x, for a desktop of w × h pixels. */
export const groundAt = (x: number, w: number, h: number) => (hillFront((x / w) * VIEW.w) / VIEW.h) * h

function ridge(f: (x: number) => number) {
  let d = `M0 ${VIEW.h} L0 ${f(0).toFixed(1)}`
  for (let x = 10; x <= VIEW.w; x += 10) d += ` L${x} ${f(x).toFixed(1)}`
  return d + ` L${VIEW.w} ${VIEW.h} Z`
}

const Cloud = ({ y, scale, duration, delay, night }: { y: number; scale: number; duration: number; delay: number; night: boolean }) => (
  <g style={{ animation: `drift ${duration}s linear ${delay}s infinite` }}>
    <g transform={`translate(0 ${y}) scale(${scale})`} fill={night ? '#8ea2cc' : '#fff'} opacity={night ? 0.28 : 0.92}>
      <ellipse cx="60" cy="30" rx="60" ry="22" />
      <ellipse cx="30" cy="38" rx="34" ry="18" />
      <ellipse cx="95" cy="40" rx="40" ry="17" />
      <ellipse cx="70" cy="16" rx="30" ry="18" />
    </g>
  </g>
)

// Gradient stops, top to bottom. Hills run back, middle, front.
const SKY = { light: ['#2f7fd6', '#6fb4ee', '#d8eefb'], dark: ['#070b1f', '#152352', '#3a4a86'] }
const GRASS = {
  light: [['#9fd27a', '#6fb552'], ['#79be56', '#4d9a3a'], ['#62b043', '#2c6a24']],
  dark: [['#2f5a4a', '#22463a'], ['#26503a', '#193a29'], ['#1f4a2c', '#0d2415']],
}
const SNOW = {
  light: [['#e3eefa', '#c3d8ee'], ['#eff6fd', '#cfe0f2'], ['#ffffff', '#c9dcf0']],
  dark: [['#5a6da3', '#42538a'], ['#7486ba', '#4c5e95'], ['#97a8d6', '#4a5b92']],
}

const STARS = Array.from({ length: 90 }, (_, i) => {
  const n = (k: number) => Math.abs(Math.sin((i + 1) * k) * 43758.5453) % 1
  return { x: n(12.9898) * VIEW.w, y: n(78.233) * 340, r: 0.6 + n(39.425) * 1.1, delay: n(93.989) * 4 }
})

function Night() {
  return (
    <>
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" style={i % 3 ? undefined : { animation: `twinkle 3.5s ease-in-out ${-s.delay}s infinite` }} />
      ))}
      <path d="M0 0l46-16" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0" style={{ animation: 'shoot 11s ease-in 3s infinite' }} />
      <circle cx="800" cy="120" r="120" fill="url(#moonglow)" />
      <circle cx="800" cy="120" r="42" fill="#f4efd8" />
      <g fill="#d8d0b0">
        <circle cx="786" cy="108" r="9" />
        <circle cx="815" cy="128" r="6.5" />
        <circle cx="797" cy="141" r="5" />
        <circle cx="816" cy="101" r="4" />
      </g>
    </>
  )
}

const HILLS = [hillBack, hillMid, hillFront]

export function Wallpaper() {
  const theme = useTheme()
  const night = theme === 'dark'
  const hills = (CHRISTMAS ? SNOW : GRASS)[theme]
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            {SKY[theme].map((c, i) => (
              <stop key={i} offset={[0, 0.55, 1][i]} stopColor={c} />
            ))}
          </linearGradient>
          <radialGradient id="sun">
            <stop offset="0" stopColor="#fff8d6" />
            <stop offset="0.35" stopColor="#ffe9a3" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ffe9a3" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="moonglow">
            <stop offset="0.3" stopColor="#cdd9ff" stopOpacity="0.45" />
            <stop offset="1" stopColor="#cdd9ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={VIEW.w} height={VIEW.h} fill="url(#sky)" />
        {night ? <Night /> : <circle cx="800" cy="120" r="150" fill="url(#sun)" />}
        <Cloud y={60} scale={1.1} duration={140} delay={-30} night={night} />
        <Cloud y={150} scale={0.7} duration={190} delay={-120} night={night} />
        <Cloud y={110} scale={0.5} duration={230} delay={-70} night={night} />
      </svg>
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} preserveAspectRatio="none">
        <defs>
          {hills.map(([top, bottom], i) => (
            <linearGradient key={i} id={`hill${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={top} />
              <stop offset="1" stopColor={bottom} />
            </linearGradient>
          ))}
        </defs>
        {HILLS.map((f, i) => (
          <path key={i} d={ridge(f)} fill={`url(#hill${i})`} />
        ))}
      </svg>
      {CHRISTMAS && (
        <>
          <Christmas />
          <Snow />
        </>
      )}
    </div>
  )
}
