import type { ReactNode } from 'react'

/** A white document area inside a window. */
export const Doc = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`print-flow h-full overflow-y-auto bg-paper px-6 py-5 text-[13px] leading-[1.6] text-ink ${className}`}>{children}</div>
)

/** The beige strip of buttons and labels under a window's title bar. */
export const Toolbar = ({ children }: { children: ReactNode }) => (
  <div className="no-print flex shrink-0 flex-wrap items-center gap-2 border-b border-chrome-dark/70 bg-chrome px-2 py-1.5 text-[12px]">{children}</div>
)

export const Address = ({ path }: { path: string }) => (
  <div className="flex min-w-0 flex-1 items-center gap-2">
    <span className="text-ink/70">Address</span>
    <span className="bevel-in min-w-0 flex-1 truncate bg-paper px-2 py-0.5 font-mono text-[12px]">{path}</span>
  </div>
)

export const Btn = ({ children, onClick, href }: { children: ReactNode; onClick?: () => void; href?: string }) => {
  const cls = 'bevel inline-flex items-center gap-1.5 bg-chrome px-3 py-1 text-[12px] text-ink hover:brightness-105 active:bevel-in'
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {children}
    </a>
  ) : (
    <button onClick={onClick} className={cls}>
      {children}
    </button>
  )
}

export const H2 = ({ children }: { children: ReactNode }) => <h2 className="mb-1.5 mt-5 border-b border-chrome-dark/60 pb-1 text-[15px] font-bold text-heading">{children}</h2>

/** Marks a gap in content.ts during development; renders nothing in production. */
export function Missing({ children }: { children: string }) {
  if (!import.meta.env.DEV) return null
  return (
    <span className="italic text-ink/55">
      {children}
      <span className="font-mono text-[10px] not-italic"> (fill in src/content.ts)</span>
    </span>
  )
}

export const Signature = () => <p className="mt-8 font-mono text-[11px] text-ink/50">TEVA//</p>
