import { useEffect } from 'react'
import { motion } from 'framer-motion'

export function Boot({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    let done = false
    const finish = () => {
      if (!done) {
        done = true
        onDone()
      }
    }
    const min = new Promise((r) => setTimeout(r, 1700))
    Promise.all([document.fonts.ready, min]).then(finish)
    const t = setTimeout(finish, 6000) // never hang on a font that will not load
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black text-white" exit={{ opacity: 0, transition: { duration: 0.4 } }} role="status">
      <div className="flex flex-col items-center gap-8">
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="h-20 w-20" />
        <p className="font-pixel text-5xl sm:text-6xl">
          TEVA <span className="text-sky">OS</span>
        </p>
        <div className="relative h-4 w-56 overflow-hidden rounded-sm border border-white/50 p-[2px]">
          <div className="absolute inset-y-[2px] flex w-16 gap-[2px]" style={{ animation: 'boot 1.6s linear infinite' }}>
            <span className="w-4 bg-sky" />
            <span className="w-4 bg-sky" />
            <span className="w-4 bg-sky" />
          </div>
        </div>
        <p className="font-pixel text-sm text-white/60">Starting TEVA's World</p>
      </div>
    </motion.div>
  )
}
