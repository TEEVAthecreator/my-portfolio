import { useRef, type ReactNode } from 'react'
import { motion, useDragControls } from 'framer-motion'
import { Icon } from './icons'

type Props = {
  title: string
  icon: string
  z: number
  active: boolean
  min: boolean
  max: boolean
  slot: number
  size: [number, number]
  wide: boolean // phones get every window full-screen and fixed
  bounds: React.RefObject<HTMLDivElement | null>
  onFocus: () => void
  onClose: () => void
  onMin: () => void
  onMax: () => void
  printable?: boolean
  children: ReactNode
}

export function Window({ title, icon, z, active, min, max, slot, size, wide, bounds, onFocus, onClose, onMin, onMax, printable, children }: Props) {
  const controls = useDragControls()
  const start = useRef<[number, number]>([112 + (slot % 8) * 28, 20 + (slot % 8) * 26])
  const full = max || !wide
  const area = bounds.current
  const w = Math.min(size[0], (area?.clientWidth ?? 1200) - 32)
  const h = Math.min(size[1], (area?.clientHeight ?? 800) - 24)

  return (
    <motion.div
      role="dialog"
      aria-label={title}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1, x: full ? 0 : undefined, y: full ? 0 : undefined }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.12 } }}
      transition={{ duration: 0.16 }}
      drag={!full}
      dragControls={controls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={bounds}
      onPointerDown={onFocus}
      className={`win absolute flex flex-col ${printable ? 'print-only-root' : 'no-print'} ${min ? 'hidden' : ''}`}
      style={full ? { inset: 0, zIndex: z, borderRadius: 0, borderWidth: 0 } : { left: start.current[0], top: start.current[1], width: w, height: h, zIndex: z }}
    >
      <div
        className={`win-title no-print flex h-[30px] shrink-0 select-none items-center gap-2 pl-2 pr-1.5 ${active ? '' : 'opacity-85 saturate-50'} ${full ? 'rounded-none' : 'cursor-move'}`}
        onPointerDown={(e) => !full && controls.start(e)}
        onDoubleClick={() => wide && onMax()}
      >
        <Icon name={icon} size={18} />
        <span className="flex-1 truncate text-[13px] font-bold">{title}</span>
        <button className="win-btn" onClick={onMin} aria-label="Minimize" title="Minimize">
          <span className="mt-2 block h-[3px] w-2.5 bg-white" />
        </button>
        {wide && (
          <button className="win-btn" onClick={onMax} aria-label={max ? 'Restore' : 'Maximize'} title={max ? 'Restore' : 'Maximize'}>
            <span className="block h-2.5 w-2.5 border-2 border-white border-t-[3px]" />
          </button>
        )}
        <button className="win-btn close" onClick={onClose} aria-label="Close" title="Close (Esc)">
          <svg viewBox="0 0 10 10" width="11" height="11" stroke="#fff" strokeWidth="2" strokeLinecap="round">
            <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
          </svg>
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </motion.div>
  )
}
