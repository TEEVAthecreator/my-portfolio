import { useEffect, useReducer, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { sectionOrder } from './content'
import { Boot } from './desktop/Boot'
import { Desktop } from './desktop/Desktop'
import { Login } from './desktop/Login'
import { EMPTY, reduce } from './desktop/wm'
import { pushKey } from './secret'

export default function App() {
  const [phase, setPhase] = useState<'boot' | 'login' | 'desktop'>('boot')
  const [wm, dispatch] = useReducer(reduce, EMPTY)
  const keys = useRef('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const r = pushKey(keys.current, e.key)
      keys.current = r.buffer
      if (r.matched) {
        setPhase('desktop')
        dispatch({ type: 'open', id: 'secret' })
        return
      }
      const n = Number(e.key)
      if (phase === 'desktop' && n >= 1 && n <= sectionOrder.length) dispatch({ type: 'open', id: sectionOrder[n - 1] })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [phase])

  return (
    <MotionConfig reducedMotion="user">
      <main className="fixed inset-0">
        {phase === 'desktop' && (
          <Desktop
            wm={wm}
            dispatch={dispatch}
            onLogOff={() => {
              dispatch({ type: 'closeAll' })
              setPhase('login')
            }}
          />
        )}
        <AnimatePresence>
          {phase === 'boot' && <Boot key="boot" onDone={() => setPhase('login')} />}
          {phase === 'login' && <Login key="login" onEnter={() => setPhase('desktop')} />}
        </AnimatePresence>
      </main>
    </MotionConfig>
  )
}
