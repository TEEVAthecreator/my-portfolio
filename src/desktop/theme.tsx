import { useSyncExternalStore } from 'react'

type Theme = 'light' | 'dark'
const root = document.documentElement

const saved = () => {
  try {
    return localStorage.getItem('theme')
  } catch {
    return null // storage blocked: fall back to the system setting
  }
}

const first = saved()
root.dataset.theme = first === 'dark' || first === 'light' ? first : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => void listeners.delete(cb)
}

export const useTheme = () => useSyncExternalStore(subscribe, () => root.dataset.theme as Theme)

function setTheme(t: Theme) {
  root.dataset.theme = t
  try {
    localStorage.setItem('theme', t)
  } catch {
    // not remembered, still applied
  }
  listeners.forEach((l) => l())
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const dark = useTheme() === 'dark'
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <button
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      onKeyDown={(e) => e.key === 'Enter' && e.stopPropagation()} // Enter also logs in on the login screen
      aria-label={label}
      title={label}
      className={`grid h-7 w-7 place-items-center rounded-sm text-white hover:bg-white/20 ${className}`}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
        {dark ? (
          <>
            <circle cx="12" cy="12" r="5" fill="#ffe27a" />
            <path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.2 4.2 7 7M17 17l2.8 2.8M4.2 19.8 7 17M17 7l2.8-2.8" stroke="#ffe27a" strokeWidth="2.2" strokeLinecap="round" />
          </>
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" fill="#fff" />
        )}
      </svg>
    </button>
  )
}
