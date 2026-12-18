import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion'
import { sectionOrder, type Section } from './content'
import { pushKey } from './secret'
import { LoadingScreen } from './ui/LoadingScreen'
import { Intro } from './ui/Intro'
import { NavigationController } from './ui/NavigationController'
import { Panels } from './ui/Panels'
import { FallbackRoom } from './ui/FallbackRoom'

const Experience = lazy(() => import('./scene/Experience'))

function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

class SceneBoundary extends Component<{ fallback: ReactNode; onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.error('3D scene failed, showing the 2D room instead', error)
    this.props.onError()
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export default function App() {
  const [webgl] = useState(hasWebGL)
  const [phase, setPhase] = useState<'loading' | 'intro' | 'room'>(webgl ? 'loading' : 'intro')
  const [entry, setEntry] = useState<'fly' | 'cut'>('fly')
  const [progress, setProgress] = useState(0)
  const [open, setOpen] = useState<{ section: Section; detail?: string } | null>(null)
  const reducedMotion = !!useReducedMotion()
  const keys = useRef('')

  const select = useCallback((section: Section, detail?: string) => setOpen({ section, detail }), [])
  const close = useCallback(() => setOpen(null), [])
  const enter = (how: 'fly' | 'cut') => {
    setEntry(how)
    setPhase('room')
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close()
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const n = Number(e.key)
      if (phase === 'room' && n >= 1 && n <= sectionOrder.length) return select(sectionOrder[n - 1])
      const r = pushKey(keys.current, e.key)
      keys.current = r.buffer
      if (r.matched) {
        if (phase !== 'room') enter('cut')
        select('secret')
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [close, select, phase])

  const fallback = <FallbackRoom onSelect={select} active={phase === 'room'} />

  return (
    <MotionConfig reducedMotion="user">
      <main className="fixed inset-0">
        {webgl ? (
          <SceneBoundary fallback={fallback} onError={() => setPhase((p) => (p === 'loading' ? 'intro' : p))}>
            <Suspense fallback={null}>
              <Experience
                phase={phase}
                open={open?.section ?? null}
                detail={open?.detail}
                entry={entry}
                reducedMotion={reducedMotion}
                onSelect={select}
                onReady={() => setPhase((p) => (p === 'loading' ? 'intro' : p))}
                onProgress={setProgress}
              />
            </Suspense>
          </SceneBoundary>
        ) : (
          fallback
        )}

        <AnimatePresence>{phase === 'loading' && <LoadingScreen key="loading" progress={progress} />}</AnimatePresence>
        <AnimatePresence>{phase === 'intro' && <Intro key="intro" onEnter={() => enter('fly')} onSkip={() => enter('cut')} />}</AnimatePresence>

        {phase === 'room' && <NavigationController open={open?.section ?? null} onSelect={select} onClose={close} />}
        <Panels open={open} onClose={close} />
      </main>
    </MotionConfig>
  )
}
