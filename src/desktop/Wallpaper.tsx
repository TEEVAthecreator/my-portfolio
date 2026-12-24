// Sky, sun, drifting clouds and rolling hills, drawn fresh as SVG. The front hill's curve is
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

const Cloud = ({ y, scale, duration, delay }: { y: number; scale: number; duration: number; delay: number }) => (
  <g style={{ animation: `drift ${duration}s linear ${delay}s infinite` }}>
    <g transform={`translate(0 ${y}) scale(${scale})`} fill="#fff" opacity="0.92">
      <ellipse cx="60" cy="30" rx="60" ry="22" />
      <ellipse cx="30" cy="38" rx="34" ry="18" />
      <ellipse cx="95" cy="40" rx="40" ry="17" />
      <ellipse cx="70" cy="16" rx="30" ry="18" />
    </g>
  </g>
)

export function Wallpaper() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f7fd6" />
            <stop offset="0.55" stopColor="#6fb4ee" />
            <stop offset="1" stopColor="#d8eefb" />
          </linearGradient>
          <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff8d6" />
            <stop offset="0.35" stopColor="#ffe9a3" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ffe9a3" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={VIEW.w} height={VIEW.h} fill="url(#sky)" />
        <circle cx="800" cy="120" r="150" fill="url(#sun)" />
        <Cloud y={60} scale={1.1} duration={140} delay={-30} />
        <Cloud y={150} scale={0.7} duration={190} delay={-120} />
        <Cloud y={110} scale={0.5} duration={230} delay={-70} />
      </svg>
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fd27a" />
          <stop offset="1" stopColor="#6fb552" />
        </linearGradient>
        <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#79be56" />
          <stop offset="1" stopColor="#4d9a3a" />
        </linearGradient>
        <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#62b043" />
          <stop offset="0.6" stopColor="#3f8b2f" />
          <stop offset="1" stopColor="#2c6a24" />
        </linearGradient>
      </defs>
      <path d={ridge(hillBack)} fill="url(#g1)" />
      <path d={ridge(hillMid)} fill="url(#g2)" />
      <path d={ridge(hillFront)} fill="url(#g3)" />
      </svg>
    </div>
  )
}
