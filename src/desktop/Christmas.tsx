import { hillFront, VIEW } from './Wallpaper'

const BULBS = ['#ff4d4d', '#ffd23f', '#4dd964', '#4da6ff', '#ff7ad9']
const noise = (n: number) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1 // same "random" layout every visit
const twinkle = (i: number) => ({ animation: `twinkle 1.6s ease-in-out ${-(i % 5) * 0.32}s infinite` })

const TREE_X = 780

export function Christmas() {
  return (
    <>
      {/* string of lights along the top edge */}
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

      {/* pixel tree standing on the front hill */}
      <svg
        viewBox="0 0 26 36"
        shapeRendering="crispEdges"
        className="absolute h-[clamp(90px,21vh,190px)]"
        style={{ left: `${(TREE_X / VIEW.w) * 100}%`, top: `${(hillFront(TREE_X) / VIEW.h) * 100}%`, transform: 'translate(-50%, -94%)' }}
      >
        <path d="M12 0h2v2h2v2h-2v2h-2V4h-2V2h2z" fill="#ffd23f" style={twinkle(1)} />
        <path d="M11 30h4v6h-4z" fill="#6b4423" />
        <path d="M11 5h4v3h2v3h2v3H7v-3h2V8h2zM9 14h8v3h2v3h2v2H5v-2h2v-3h2zM7 22h12v3h2v3h3v3H2v-3h3v-3h2z" fill="#1f7a3a" />
        <path d="M7 13h4v1H7zM15 13h4v1h-4zM5 21h5v1H5zM16 21h5v1h-5zM2 30h7v1H2zM17 30h7v1h-7zM11 5h4v1h-4z" fill="#fff" />
        {[[12, 9], [9, 12], [16, 12], [13, 16], [8, 19], [17, 19], [12, 20], [7, 26], [12, 25], [17, 25], [20, 28], [4, 29], [10, 28], [15, 28]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="2" height="2" fill={BULBS[i % BULBS.length]} style={twinkle(i)} />
        ))}
      </svg>
    </>
  )
}

export function Snow() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 60 }, (_, i) => {
        const size = 2 + Math.round(noise(i + 1) * 4)
        const duration = 9 + noise(i + 50) * 10
        return (
          <span
            key={i}
            className="absolute -top-2 bg-white"
            style={{ left: `${noise(i + 200) * 100}%`, width: size, height: size, opacity: 0.55 + noise(i + 9) * 0.45, animation: `snow ${duration}s linear ${-noise(i + 90) * duration}s infinite` }}
          />
        )
      })}
    </div>
  )
}
