import { motion } from 'framer-motion'

export function LoadingScreen({ progress }: { progress: number }) {
  const pct = Math.round(progress)
  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-navy"
      exit={{ opacity: 0, transition: { duration: 0.8 } }}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-6">
        <p className="font-mono text-5xl font-medium tracking-tight text-cream sm:text-6xl">TEVA//</p>
        <div className="h-px w-56 overflow-hidden bg-cream/15">
          <motion.div className="h-full bg-amber" initial={{ width: '6%' }} animate={{ width: `${Math.max(6, pct)}%` }} />
        </div>
        <p className="font-mono text-xs text-cream/60">{pct < 100 ? `unlocking the studio ${pct}%` : 'switching on the lamps'}</p>
      </div>
    </motion.div>
  )
}
