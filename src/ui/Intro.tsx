import { motion } from 'framer-motion'
import { profile } from '../content'

const line = (delay: number) => ({
  initial: { opacity: 0, y: 14, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay, duration: 0.9, ease: [0.2, 0.7, 0.2, 1] as const } },
})

export function Intro({ onEnter, onSkip }: { onEnter: () => void; onSkip: () => void }) {
  return (
    <motion.section
      className="fixed inset-0 z-40 flex flex-col justify-end bg-gradient-to-r from-navy/90 via-navy/50 to-transparent p-6 pb-14 sm:justify-center sm:p-16"
      exit={{ opacity: 0, transition: { duration: 0.7 } }}
      aria-labelledby="intro-title"
    >
      <div className="max-w-xl">
        <motion.h1 id="intro-title" {...line(0.3)} className="font-display text-[clamp(2.2rem,6vw,4.4rem)] leading-[1.02] text-cream">
          WELCOME TO MY WORLD.
        </motion.h1>
        <motion.p {...line(1.2)} className="mt-6 font-display text-[clamp(1.5rem,3.2vw,2.2rem)] text-amber">
          I'm {profile.alias}.
        </motion.p>
        <motion.p {...line(1.9)} className="mt-2 max-w-md text-lg leading-relaxed text-cream/85">
          {profile.tagline}
        </motion.p>
        <motion.div {...line(2.6)} className="mt-10 flex items-center gap-6">
          <button
            autoFocus
            onClick={onEnter}
            className="rounded-sm border border-cream/70 px-6 py-2.5 font-mono text-sm text-cream transition-colors hover:bg-cream hover:text-navy"
          >
            Enter
          </button>
          <button onClick={onSkip} className="font-mono text-xs text-cream/60 underline-offset-4 hover:text-cream hover:underline">
            Skip intro
          </button>
        </motion.div>
      </div>
    </motion.section>
  )
}
