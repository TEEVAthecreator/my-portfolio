import { useEffect, useRef, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useIsWide } from './useIsWide'

type Props = {
  title: string // for screen readers
  path: string // the small system label in the corner
  onClose: () => void
  children: ReactNode
  bare?: boolean // no paper: the child draws its own object (the phone)
}

/** A document laid down beside the object: right side on desktop, bottom sheet on phones. */
export function InformationPanel({ title, path, onClose, children, bare }: Props) {
  const wide = useIsWide()
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => closeRef.current?.focus({ preventScroll: true }), [])

  const motionProps = wide
    ? { initial: { opacity: 0, x: 60, rotate: 1.5 }, animate: { opacity: 1, x: 0, rotate: 0 }, exit: { opacity: 0, x: 60, rotate: 1 } }
    : { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }

  return (
    <motion.aside
      role="dialog"
      aria-label={title}
      {...motionProps}
      transition={{ type: 'spring', damping: 26, stiffness: 220 }}
      className={
        wide
          ? 'fixed bottom-24 right-5 top-5 z-30 flex w-[min(460px,42vw)] flex-col'
          : 'fixed inset-x-0 bottom-0 z-30 flex max-h-[66vh] flex-col'
      }
    >
      <div
        className={`relative flex min-h-0 flex-1 flex-col ${bare ? '' : 'paper shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]'} ${
          wide ? (bare ? '' : 'rounded-[3px]') : bare ? '' : 'rounded-t-xl'
        }`}
      >
        <div className={`flex items-center justify-between gap-4 px-6 pb-2 pt-4 ${bare ? 'text-cream' : 'text-walnut'}`}>
          <span className="font-mono text-[11px]">{path}</span>
          <button
            ref={closeRef}
            onClick={onClose}
            className={`rounded-sm px-2 py-1 font-mono text-[11px] transition-colors ${bare ? 'hover:bg-cream/10' : 'hover:bg-walnut/10'}`}
          >
            Back to room <kbd className="ml-1 opacity-60">esc</kbd>
          </button>
        </div>
        <div className="scroll-quiet min-h-0 flex-1 overflow-y-auto px-6 pb-7">{children}</div>
      </div>
    </motion.aside>
  )
}

/** Marks a gap in content.ts during development; renders nothing in production. */
export function Missing({ children }: { children: string }) {
  if (!import.meta.env.DEV) return null
  return (
    <span className="italic text-walnut/70">
      {children}
      <span className="font-mono text-[10px] not-italic"> (fill in src/content.ts)</span>
    </span>
  )
}

export function Signature() {
  return <p className="mt-8 font-mono text-xs text-walnut/80">TEVA//</p>
}
