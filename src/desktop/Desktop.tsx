import { useEffect, useRef, useState, type Dispatch, type ReactNode } from 'react'
import { AnimatePresence } from 'framer-motion'
import { profile, sectionMeta, sectionOrder, visibleProjects } from '../content'
import { About } from '../windows/About'
import { CV } from '../windows/CV'
import { ProjectDoc, Projects } from '../windows/Projects'
import { Achievements, Contact, Experience, Skills, Socials } from '../windows/Sections'
import { Terminal } from '../windows/Terminal'
import { Icon } from './icons'
import { PixelTeva } from './PixelTeva'
import { CHRISTMAS } from './season'
import { Taskbar } from './Taskbar'
import { useIsWide } from './useIsWide'
import { Wallpaper } from './Wallpaper'
import { Window } from './Window'
import { active, type Action, type WM } from './wm'

type Spec = { title: string; icon: string; size: [number, number]; content: ReactNode; printable?: boolean }

function describe(id: string, open: (id: string) => void): Spec | null {
  if (id.startsWith('project:')) {
    const p = visibleProjects.find((x) => `project:${x.id}` === id)
    return p ? { title: p.name, icon: 'doc', size: [720, 600], content: <ProjectDoc p={p} /> } : null
  }
  switch (id) {
    case 'about':
      return { title: 'About me', icon: 'person', size: [640, 600], content: <About /> }
    case 'projects':
      return { title: 'Projects', icon: 'folder', size: [760, 460], content: <Projects onOpen={open} /> }
    case 'experience':
      return { title: 'Experience', icon: 'picture', size: [620, 600], content: <Experience /> }
    case 'skills':
      return { title: 'Skills', icon: 'books', size: [680, 560], content: <Skills /> }
    case 'achievements':
      return { title: 'Achievements', icon: 'trophy', size: [600, 540], content: <Achievements /> }
    case 'contact':
      return { title: 'New message', icon: 'mail', size: [540, 480], content: <Contact /> }
    case 'socials':
      return { title: 'Socials', icon: 'globe', size: [600, 460], content: <Socials /> }
    case 'cv':
      return { title: `CV - ${profile.name}`, icon: 'doc', size: [780, 820], content: <CV />, printable: true }
    case 'secret':
      return { title: 'Terminal', icon: 'terminal', size: [620, 380], content: <Terminal /> }
  }
  return null
}

type Props = { wm: WM; dispatch: Dispatch<Action>; onLogOff: () => void }

export function Desktop({ wm, dispatch, onLogOff }: Props) {
  const wide = useIsWide()
  const area = useRef<HTMLDivElement>(null)
  const [startOpen, setStartOpen] = useState(false)
  const [hint, setHint] = useState(true)
  const open = (id: string) => {
    dispatch({ type: 'open', id })
    setStartOpen(false)
    setHint(false)
  }
  useEffect(() => {
    const t = setTimeout(() => setHint(false), 9000)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (startOpen) setStartOpen(false)
      else {
        const id = active(wm)
        if (id) dispatch({ type: 'close', id })
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [wm, startOpen, dispatch])

  const top = active(wm)
  const items = wm.wins.map((w) => ({ id: w.id, min: w.min, ...(describe(w.id, open) ?? { title: w.id, icon: 'doc' }) }))

  return (
    <div className="desktop-root fixed inset-0 flex flex-col">
      <div ref={area} className="desktop-area relative min-h-0 flex-1 overflow-hidden">
        <div className="no-print absolute inset-0">
          <Wallpaper />
        </div>
        <div className="no-print absolute inset-0">
          <PixelTeva onClick={() => open('about')} hint={hint ? `${CHRISTMAS ? 'Merry Christmas!' : 'Hi,'} I’m TEVA. Click an icon to look around.` : undefined} scale={wide ? 2.5 : 1.6} />
        </div>

        <ul className={`no-print absolute left-2 ${CHRISTMAS ? 'top-7' : 'top-2'} ${wide ? 'flex w-[88px] flex-col gap-1' : 'grid w-[calc(100%-1rem)] grid-cols-4 gap-1'}`} aria-label="Desktop">
          {sectionOrder.map((s) => (
            <li key={s}>
              <button
                onClick={() => open(s)}
                className="group flex w-full flex-col items-center gap-1 rounded-sm px-1 py-1.5 text-center text-[11px] leading-tight text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.95),0_0_4px_rgba(0,0,0,0.7)] hover:bg-select/40 focus-visible:bg-select/50"
              >
                <Icon name={sectionMeta[s].icon} size={wide ? 40 : 34} className="drop-shadow-[1px_2px_1px_rgba(0,0,0,0.45)] transition-transform group-hover:-translate-y-0.5" />
                <span>{sectionMeta[s].label}</span>
              </button>
            </li>
          ))}
        </ul>

        <AnimatePresence>
          {wm.wins.map((w) => {
            const spec = describe(w.id, open)
            if (!spec) return null
            return (
              <Window
                key={w.id}
                title={spec.title}
                icon={spec.icon}
                size={spec.size}
                printable={spec.printable}
                z={w.z}
                active={top === w.id}
                min={w.min}
                max={w.max}
                slot={w.slot}
                wide={wide}
                bounds={area}
                onFocus={() => top !== w.id && dispatch({ type: 'focus', id: w.id })}
                onClose={() => dispatch({ type: 'close', id: w.id })}
                onMin={() => dispatch({ type: 'minimize', id: w.id })}
                onMax={() => dispatch({ type: 'toggleMax', id: w.id })}
              >
                {spec.content}
              </Window>
            )
          })}
        </AnimatePresence>
      </div>

      <Taskbar
        items={items}
        activeId={top}
        startOpen={startOpen}
        onStart={() => setStartOpen((v) => !v)}
        onItem={(id) => dispatch({ type: 'taskbar', id })}
        onOpen={open}
        onLogOff={() => {
          setStartOpen(false)
          onLogOff()
        }}
      />
    </div>
  )
}
