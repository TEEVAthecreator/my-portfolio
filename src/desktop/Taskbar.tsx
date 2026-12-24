import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile, sectionMeta, sectionOrder } from '../content'
import { Icon } from './icons'
import { usePixelHead } from './PixelTeva'
import { ThemeToggle } from './theme'

export type TaskItem = { id: string; title: string; icon: string; min: boolean }

type Props = {
  items: TaskItem[]
  activeId: string | null
  startOpen: boolean
  onStart: () => void
  onItem: (id: string) => void
  onOpen: (id: string) => void
  onLogOff: () => void
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(t)
  }, [])
  return <time dateTime={now.toISOString()}>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
}

export function Taskbar({ items, activeId, startOpen, onStart, onItem, onOpen, onLogOff }: Props) {
  const head = usePixelHead(16)
  return (
    <>
      <AnimatePresence>
        {startOpen && (
          <>
            <button className="fixed inset-0 z-40 cursor-default" aria-label="Close start menu" onClick={onStart} />
            <motion.nav
              aria-label="Start menu"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.1 } }}
              transition={{ duration: 0.14 }}
              className="win fixed bottom-10 left-0 z-50 w-[300px] overflow-hidden rounded-b-none"
            >
              <div className="win-title flex items-center gap-3 px-3 py-2.5">
                {head && (
                  <span className="grid h-12 w-12 place-items-center overflow-hidden rounded border-2 border-white/70 bg-gradient-to-b from-sky-light to-[#9fd27a]">
                    <img src={head.toDataURL()} alt="" className="pixelated h-11 w-auto" />
                  </span>
                )}
                <div className="leading-tight">
                  <p className="text-[15px] font-bold">{profile.alias}</p>
                  <p className="text-[11px] opacity-85">{profile.role}</p>
                </div>
              </div>
              <ul className="bg-paper p-1.5">
                {sectionOrder.map((s) => (
                  <li key={s}>
                    <button onClick={() => onOpen(s)} className="flex w-full items-center gap-3 rounded-sm px-2 py-1.5 text-left hover:bg-select hover:text-white">
                      <Icon name={sectionMeta[s].icon} size={24} />
                      <span>{sectionMeta[s].label}</span>
                    </button>
                  </li>
                ))}
                <li className="my-1 border-t border-chrome-dark/60" />
                <li>
                  <button onClick={() => onOpen('secret')} className="flex w-full items-center gap-3 rounded-sm px-2 py-1.5 text-left hover:bg-select hover:text-white">
                    <Icon name="terminal" size={24} />
                    <span>
                      Terminal <span className="ml-1 font-mono text-[11px] opacity-60">//teva</span>
                    </span>
                  </button>
                </li>
              </ul>
              <div className="flex justify-end bg-gradient-to-b from-title-light to-title px-3 py-1.5">
                <button onClick={onLogOff} className="rounded-sm px-2 py-1 text-[12px] font-bold text-white hover:bg-white/15">
                  Log off
                </button>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>

      <footer className="no-print relative z-50 flex h-10 shrink-0 select-none items-stretch bg-gradient-to-b from-[#3b7be6] via-[#245edc] to-[#1a46ab] text-white dark:from-[#2f3d66] dark:via-[#1c2747] dark:to-[#121a33] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
        <button
          onClick={onStart}
          aria-expanded={startOpen}
          className={`flex items-center gap-1.5 rounded-r-xl bg-gradient-to-b from-[#4fbf3a] to-[#2d8a24] pl-2.5 pr-4 font-pixel text-[18px] italic tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.45),2px_0_6px_rgba(0,0,0,0.3)] ${
            startOpen ? 'brightness-90' : 'hover:brightness-110'
          }`}
        >
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="h-6 w-6" />
          start
        </button>
        <ul className="flex min-w-0 flex-1 items-center gap-1 px-2">
          {items.map((it) => (
            <li key={it.id} className="min-w-0 max-w-[180px] flex-1">
              <button
                onClick={() => onItem(it.id)}
                aria-pressed={it.id === activeId && !it.min}
                className={`flex h-7 w-full items-center gap-1.5 truncate rounded-sm px-2 text-[12px] ${
                  it.id === activeId && !it.min ? 'bg-[#163a9a] dark:bg-[#0c1226] shadow-[inset_1px_1px_3px_rgba(0,0,0,0.5)]' : 'bg-[#3a76e8] dark:bg-[#33436f] dark:hover:bg-[#3e5085] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] hover:bg-[#4d86f0]'
                } ${it.min ? 'opacity-80' : ''}`}
              >
                <Icon name={it.icon} size={16} />
                <span className="truncate">{it.title}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3 border-l border-white/25 bg-[#0f9ae8]/60 px-3 dark:bg-[#0c1226]/70 text-[12px]">
          <ThemeToggle />
          <span className="hidden font-mono font-semibold opacity-90 sm:inline">TEVA//</span>
          <Clock />
        </div>
      </footer>
    </>
  )
}
