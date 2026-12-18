import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sectionMeta, sectionOrder, type Section } from '../content'
import { useIsWide } from './useIsWide'

type Props = { open: Section | null; onSelect: (s: Section) => void; onClose: () => void }

const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
)

// One line icon per object in the room.
const ICONS: Record<(typeof sectionOrder)[number], ReactNode> = {
  about: (
    <Svg>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c.8-3.8 3.8-6 7.5-6s6.7 2.2 7.5 6" />
    </Svg>
  ),
  projects: (
    <Svg>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M9 20h6M12 16v4" />
    </Svg>
  ),
  experience: (
    <Svg>
      <rect x="4" y="3.5" width="16" height="17" rx="1" />
      <path d="m7.5 16 3-4 2.5 3 1.5-2 2 3" />
    </Svg>
  ),
  skills: (
    <Svg>
      <path d="M5 20V5M9 20V4M13 20V6" />
      <path d="m16 20 2.8-13.5" />
      <path d="M3 20h18" />
    </Svg>
  ),
  achievements: (
    <Svg>
      <rect x="3.5" y="6" width="17" height="13" rx="1" />
      <path d="M3.5 12.5h17M10 9.2h4M10 15.7h4" />
    </Svg>
  ),
  contact: (
    <Svg>
      <rect x="7" y="2.5" width="10" height="19" rx="2.2" />
      <path d="M11 18.5h2" />
    </Svg>
  ),
  socials: (
    <Svg>
      <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3.5 21h17" />
      <circle cx="14.5" cy="12.5" r=".6" fill="currentColor" />
    </Svg>
  ),
}

/** The non-3D way around the room: a dock of every object, the first-visit hint, the signature. */
export function NavigationController({ open, onSelect, onClose }: Props) {
  const wide = useIsWide()
  const [explored, setExplored] = useState(false)
  useEffect(() => {
    if (open) setExplored(true)
  }, [open])

  return (
    <>
      <header className="pointer-events-none fixed left-5 top-4 z-20 select-none">
        <p className="font-mono text-[15px] font-semibold tracking-tight text-cream">TEVA//</p>
        <p className="text-xs text-cream/55">Teva's World</p>
      </header>

      <AnimatePresence>
        {!explored && (
          <motion.p
            className="pointer-events-none fixed inset-x-0 bottom-24 z-20 text-center text-[13px] text-cream/70 md:bottom-auto md:top-5"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 1.6 } }}
            exit={{ opacity: 0 }}
          >
            {wide ? 'Drag to look around. Click any object to open it.' : 'Drag to look around. Tap any object.'}
          </motion.p>
        )}
      </AnimatePresence>

      {(wide || !open) && (
        <nav aria-label="Objects in the room" className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-3">
          <ul className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-cream/12 bg-[#151821]/75 p-1.5 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(217,198,154,0.08)] backdrop-blur-md">
            {sectionOrder.map((s, i) => {
              const active = open === s
              return (
                <li key={s} className="relative">
                  {active && (
                    <motion.span
                      layoutId="dock-active"
                      className="absolute inset-0 z-0 rounded-full bg-cream shadow-[0_4px_14px_-4px_rgba(214,154,96,0.6)]"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <button
                    onClick={() => (active ? onClose() : onSelect(s))}
                    aria-pressed={active}
                    aria-label={wide ? undefined : sectionMeta[s].label}
                    title={`${sectionMeta[s].label}: ${sectionMeta[s].object} (${i + 1})`}
                    className={`relative z-10 flex items-center gap-2 rounded-full text-[13px] font-medium transition-colors ${
                      wide ? 'h-10 px-3.5' : 'h-11 w-11 justify-center'
                    } ${active ? 'text-navy' : 'text-cream/70 hover:bg-cream/[0.07] hover:text-cream'}`}
                  >
                    {ICONS[s]}
                    {wide && <span>{sectionMeta[s].label}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      )}

      <p className="pointer-events-none fixed bottom-7 right-5 z-10 hidden font-mono text-[11px] text-cream/35 xl:block">
        made by TEVA// in Cairo
      </p>
    </>
  )
}
