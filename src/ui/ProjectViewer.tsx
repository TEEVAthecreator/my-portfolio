import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { visibleProjects as projects, type Project } from '../content'
import { Missing } from './InformationPanel'
import { useIsWide } from './useIsWide'

/** The monitor's screen: a small desktop OS with one folder per project, each opening a single readable file. */
export function ProjectViewer({ onClose }: { onClose: () => void }) {
  const wide = useIsWide()
  const [id, setId] = useState<string | null>(wide ? projects[0]?.id ?? null : null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const docRef = useRef<HTMLElement>(null)
  useEffect(() => closeRef.current?.focus({ preventScroll: true }), [])
  useEffect(() => docRef.current?.scrollTo({ top: 0 }), [id])
  const project = projects.find((p) => p.id === id)

  return (
    <motion.div
      role="dialog"
      aria-label="Projects"
      className="fixed inset-0 z-30 grid place-items-center p-3 pb-24 sm:p-8 sm:pb-24"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1, transition: { delay: 0.35, duration: 0.35 } }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
    >
      <div className="flex h-[min(640px,100%)] w-[min(1000px,100%)] flex-col overflow-hidden rounded-md bg-forest shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] ring-1 ring-cream/20">
        {/* title bar with classic stripes */}
        <div className="flex items-center gap-3 border-b border-navy/40 bg-cream px-3 py-1.5 text-navy">
          <div className="h-3 flex-1 bg-[repeating-linear-gradient(transparent_0_2px,rgb(23_26_35/0.35)_2px_3px)]" aria-hidden />
          <span className="truncate font-mono text-xs">teva@studio: ~/projects{project ? `/${project.id}` : ''}</span>
          <div className="h-3 flex-1 bg-[repeating-linear-gradient(transparent_0_2px,rgb(23_26_35/0.35)_2px_3px)]" aria-hidden />
          <button ref={closeRef} onClick={onClose} className="shrink-0 rounded-sm px-2 font-mono text-[11px] hover:bg-navy/10">
            Back to room <kbd className="opacity-60">esc</kbd>
          </button>
        </div>

        <div className="flex min-h-0 flex-1">
          {(wide || !project) && (
            <ul className="scroll-quiet w-full shrink-0 space-y-0.5 overflow-y-auto p-3 sm:w-64 sm:border-r sm:border-cream/10" aria-label="Project folders">
              {projects.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => setId(p.id)}
                    aria-current={p.id === id}
                    className={`flex w-full items-start gap-3 rounded px-2.5 py-2.5 text-left transition-colors ${p.id === id ? 'bg-cream/15' : 'hover:bg-cream/[0.06]'}`}
                  >
                    <Folder open={p.id === id} />
                    <span className="min-w-0">
                      <span className="block text-[14px] font-medium leading-snug text-cream">{p.name}</span>
                      {p.period && <span className="mt-0.5 block font-mono text-[11px] text-sage">{p.period}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {project && (
            <article ref={docRef} className="paper scroll-quiet min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-9" aria-label={project.name}>
              {!wide && (
                <button onClick={() => setId(null)} className="mb-3 font-mono text-[11px] text-walnut">
                  All folders
                </button>
              )}
              <ProjectDoc p={project} />
            </article>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function Part({ title, show, missing, children }: { title: string; show: boolean; missing: string; children: ReactNode }) {
  if (!show && !import.meta.env.DEV) return null
  return (
    <section className="mt-7">
      <h3 className="mb-2 font-display text-lg text-forest">{title}</h3>
      {show ? children : <Missing>{missing}</Missing>}
    </section>
  )
}

function ProjectDoc({ p }: { p: Project }) {
  const links = [
    ['Live', p.demo],
    ['Code', p.github],
  ].filter(([, href]) => href) as [string, string][]
  return (
    <div className="max-w-[68ch] text-[15.5px] leading-[1.7]">
      <p className="font-mono text-xs text-walnut">{[p.org, p.period].filter(Boolean).join(' / ')}</p>
      <h2 className="mt-1 font-display text-[2rem] leading-tight">{p.name}</h2>
      {p.overview ? <p className="mt-3 text-[17px] leading-relaxed">{p.overview}</p> : <Missing>Overview not written yet.</Missing>}

      {links.length > 0 && (
        <p className="mt-4 flex flex-wrap gap-2">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-forest px-3.5 py-1.5 text-[13px] font-medium text-cream transition-colors hover:bg-ink"
            >
              {label}: {href.replace(/^https?:\/\//, '')}
            </a>
          ))}
        </p>
      )}
      {p.internal && links.length === 0 && <p className="mt-3 text-sm text-walnut">A company product, so there is no public code or demo.</p>}

      <Part title="The problem" show={!!p.problem} missing="Problem statement not written yet.">
        <p>{p.problem}</p>
      </Part>
      <Part title="What I built" show={!!p.contribution?.length} missing="Contribution not written yet.">
        <ul className="list-disc space-y-2 pl-5 marker:text-amber">
          {p.contribution?.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Part>
      <Part title="Architecture" show={!!p.architecture} missing="Architecture notes not written yet.">
        <p>{p.architecture}</p>
      </Part>
      <Part title="Stack" show={!!p.stack?.length} missing="Stack not listed yet.">
        <ul className="flex flex-wrap gap-1.5">
          {p.stack?.map((s) => (
            <li key={s} className="rounded-sm border border-forest/25 bg-forest/[0.06] px-2 py-0.5 font-mono text-[12.5px] text-forest">
              {s}
            </li>
          ))}
        </ul>
      </Part>
      <Part title="Screenshots" show={!!p.screenshots?.length} missing="No screenshots yet.">
        <div className="grid gap-4 sm:grid-cols-2">
          {p.screenshots?.map((src) => (
            <img key={src} src={src} alt={`${p.name} screenshot`} loading="lazy" className="w-full rounded-sm shadow ring-1 ring-walnut/20" />
          ))}
        </div>
      </Part>
      <p className="mt-10 font-mono text-xs text-walnut/80">TEVA//</p>
    </div>
  )
}

function Folder({ open }: { open: boolean }) {
  return (
    <span className="relative mt-0.5 block h-6 w-8 shrink-0" aria-hidden>
      <span className="absolute left-0 top-0 h-2 w-3.5 rounded-t-sm bg-amber" />
      <span className={`absolute inset-x-0 bottom-0 top-1.5 rounded-sm ${open ? 'bg-cream' : 'bg-amber'}`} />
    </span>
  )
}
