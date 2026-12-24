import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { profile } from '../content'
import { usePixelHead } from './PixelTeva'
import { ThemeToggle } from './theme'
import { Wallpaper } from './Wallpaper'

export function Login({ onEnter }: { onEnter: () => void }) {
  const head = usePixelHead(32)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Enter' && onEnter()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onEnter])

  return (
    <motion.section className="fixed inset-0 z-40 overflow-hidden" exit={{ opacity: 0, transition: { duration: 0.5 } }} aria-labelledby="intro-title">
      <div className="absolute inset-0 blur-[2px] brightness-75 saturate-75">
        <Wallpaper />
      </div>
      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0b3fa7] to-transparent dark:from-[#050816]" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0b3fa7] to-transparent dark:from-[#050816]" />

      <div className="relative grid h-full grid-cols-1 content-center gap-10 px-8 sm:grid-cols-[minmax(0,30rem)_auto_auto] sm:justify-center sm:gap-10 sm:px-12 lg:gap-14 lg:px-16">
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.2, duration: 0.6 } }} className="text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.35)] sm:text-right">
          <h1 id="intro-title" className="font-pixel text-[clamp(1.9rem,4.4vw,3.6rem)] leading-[1.05]">
            WELCOME TO
            <br />
            MY WORLD.
          </h1>
          <p className="mt-4 max-w-[30ch] text-[18px] font-bold leading-snug sm:ml-auto">
            I'm {profile.alias}. {profile.tagline}
          </p>
        </motion.div>
        <div className="hidden w-px bg-white/40 sm:block" />
        <motion.button
          autoFocus
          onClick={onEnter}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0, transition: { delay: 0.5, duration: 0.6 } }}
          className="group flex w-fit items-center gap-4 rounded-md border border-white/0 px-4 py-3 text-left text-white hover:border-white/40 hover:bg-white/10"
        >
          <span className="grid h-20 w-20 place-items-center overflow-hidden rounded-md border-2 border-white/80 bg-gradient-to-b from-sky-light to-[#9fd27a] shadow-lg">
            {head && <img src={head.toDataURL()} alt="" className="pixelated h-[72px] w-auto" />}
          </span>
          <span>
            <span className="block text-[20px] font-bold">{profile.alias}</span>
            <span className="block text-[13px] opacity-85">Click to log in, or press Enter</span>
          </span>
        </motion.button>
      </div>
      <ThemeToggle className="absolute right-4 top-4" />
    </motion.section>
  )
}
