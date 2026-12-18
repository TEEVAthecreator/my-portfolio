import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { achievements, experience, profile, skillShelves, socials } from '../content'
import { Missing, Signature } from './InformationPanel'

const H2 = ({ children }: { children: string }) => <h3 className="mb-3 mt-8 font-display text-xl text-forest">{children}</h3>

// ---------------------------------------------------------------- about: a personnel file

export function AboutPanel() {
  const facts: [string, string][] = [
    ['Role', `${profile.role} at ${profile.company}`],
    ['Focus', profile.focus],
    ['Studied at', profile.education],
    ['Based in', profile.location],
  ]
  return (
    <article>
      <div className="relative mt-2 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-[2.6rem] leading-[1.02] text-ink">{profile.name}</h2>
          <p className="mt-2 text-walnut">
            goes by <span className="font-mono font-medium text-ink">{profile.alias}//</span>
          </p>
        </div>
        <figure className="relative -mt-1 w-28 shrink-0 rotate-3 bg-[#f3ead2] p-1.5 pb-5 shadow-md">
          <span className="absolute -top-2 left-1/2 h-4 w-10 -translate-x-1/2 -rotate-2 bg-amber/45" aria-hidden />
          <img src={profile.portrait} alt={`Portrait of ${profile.name}`} className="aspect-[4/5] w-full object-cover" />
        </figure>
      </div>

      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-y border-walnut/25 py-4 text-[15px]">
        {facts.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="font-mono text-xs leading-6 text-walnut">{k}</dt>
            <dd className="leading-6">{v}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-5 text-[16px] leading-[1.7]">{profile.intro}</p>

      <H2>How I work</H2>
      <ul className="space-y-3">
        {profile.philosophy.map((p) => (
          <li key={p.word} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-3">
            <span className="font-display text-lg text-forest">{p.word}</span>
            <span className="leading-relaxed">{p.line}</span>
          </li>
        ))}
      </ul>

      <H2>Outside the editor</H2>
      <ul className="flex flex-wrap gap-2">
        {profile.interests.map((i) => (
          <li key={i} className="rounded-sm border border-walnut/30 px-2.5 py-1 text-sm">
            {i}
          </li>
        ))}
      </ul>
      <Signature />
    </article>
  )
}

// ---------------------------------------------------------------- experience: the gallery wall

export function ExperiencePanel({ focus }: { focus?: string }) {
  const refs = useRef<Record<string, HTMLLIElement | null>>({})
  useEffect(() => {
    if (focus) refs.current[focus]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [focus])
  return (
    <article>
      <h2 className="mt-2 font-display text-3xl text-ink">Experience</h2>
      <p className="mt-1 text-walnut">Each frame on the wall is one chapter.</p>
      <ol className="relative mt-6 border-l border-walnut/35 pl-6">
        {experience.map((m) => (
          <li
            key={m.id}
            ref={(el) => {
              refs.current[m.id] = el
            }}
            className={`relative mb-7 rounded-sm transition-colors ${focus === m.id ? 'bg-amber/15 -ml-3 p-3' : ''}`}
          >
            <span className={`absolute top-2 h-2.5 w-2.5 rounded-full ${focus === m.id ? '-left-[1.95rem] bg-amber' : '-left-[1.95rem] bg-walnut'}`} />
            <p className="font-mono text-[11px] text-walnut">
              {m.kind.toLowerCase()} {m.period ? `/ ${m.period}` : ''}
            </p>
            <h3 className="mt-1 font-display text-xl leading-snug">{m.title}</h3>
            <p className="text-[15px] text-forest">{m.place}</p>
            {!m.period && (
              <p className="mt-1 text-sm">
                <Missing>Dates not added yet.</Missing>
              </p>
            )}
            {m.details?.length ? (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-[15px] leading-relaxed marker:text-walnut">
                {m.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm">
                <Missing>Details not written yet.</Missing>
              </p>
            )}
          </li>
        ))}
      </ol>
      <Signature />
    </article>
  )
}

// ---------------------------------------------------------------- skills: the library card catalogue

export function SkillsPanel() {
  return (
    <article>
      <h2 className="mt-2 font-display text-3xl text-ink">Skills</h2>
      <p className="mt-1 text-walnut">One shelf per part of the stack.</p>
      <div className="mt-6 space-y-4">
        {skillShelves.map((s) => (
          <section key={s.shelf} className="ruled bg-[position:0_8px] rounded-[2px] bg-[#efe4c6] px-4 pb-3 pt-2 shadow-sm ring-1 ring-walnut/15">
            <h3 className="font-display text-lg leading-7 text-forest">{s.shelf}</h3>
            {s.items.length ? (
              <ul className="flex flex-wrap gap-x-4 font-mono text-[13px] leading-7">
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-7">
                <Missing>Nothing on this shelf yet.</Missing>
              </p>
            )}
          </section>
        ))}
      </div>
      <Signature />
    </article>
  )
}

// ---------------------------------------------------------------- achievements: what's in the drawer

export function AchievementsPanel() {
  return (
    <article>
      <h2 className="mt-2 font-display text-3xl text-ink">Achievements</h2>
      <p className="mt-1 text-walnut">Kept in the top drawer.</p>
      {achievements.length ? (
        <ul className="mt-6 space-y-3">
          {achievements.map((a, i) => (
            <motion.li
              key={a.title}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.08 } }}
              className="rounded-[2px] bg-[#f3ead2] p-4 shadow-sm ring-1 ring-walnut/15"
            >
              <p className="font-mono text-[11px] text-walnut">{[a.issuer, a.year].filter(Boolean).join(', ')}</p>
              <h3 className="font-display text-lg">{a.link ? <a href={a.link} target="_blank" rel="noreferrer" className="underline decoration-amber underline-offset-4">{a.title}</a> : a.title}</h3>
              {a.note && <p className="mt-1 text-[15px] leading-relaxed">{a.note}</p>}
            </motion.li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-[2px] border border-dashed border-walnut/40 p-5 text-[15px] leading-relaxed">
          <Missing>The drawer is empty for now.</Missing>
        </div>
      )}
      <Signature />
    </article>
  )
}

// ---------------------------------------------------------------- socials: out the door

export function SocialsPanel() {
  return (
    <article>
      <h2 className="mt-2 font-display text-3xl text-ink">Out the door</h2>
      <p className="mt-1 text-walnut">Where else to find me. Links open in a new tab.</p>
      <ul className="mt-6 divide-y divide-walnut/20 border-y border-walnut/20">
        {socials.filter((s) => s.href || import.meta.env.DEV).map((s) => (
          <li key={s.label} className="py-4">
            {s.href ? (
              <a href={s.href} target="_blank" rel="noreferrer" className="group block">
                <span className="font-display text-xl group-hover:text-forest">{s.label}</span>
                <span className="ml-3 font-mono text-[11px] text-walnut">{s.href.replace(/^https?:\/\//, '')}</span>
                <span className="mt-0.5 block text-[15px]">{s.note}</span>
              </a>
            ) : (
              <>
                <span className="font-display text-xl text-ink/60">{s.label}</span>
                <span className="mt-0.5 block text-sm">
                  <Missing>Link not added yet.</Missing>
                </span>
              </>
            )}
          </li>
        ))}
      </ul>
      <Signature />
    </article>
  )
}

// ---------------------------------------------------------------- //teva

const SECRET_LINES = [
  '$ whoami',
  'teva, the one who built this room',
  '$ cat notes.txt',
  'You found the back door. Hi.',
  'Nothing in here was downloaded: every chair, book and curl of hair is code.',
  'Made with React Three Fiber, drei, postprocessing, Tailwind and Framer Motion.',
  'Type //teva anywhere to come back.',
]

export function SecretPanel() {
  return (
    <div className="font-mono text-[13px] leading-7 text-sage">
      {SECRET_LINES.map((l, i) => (
        <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 + i * 0.35 } }} className={l.startsWith('$') ? 'text-cream' : ''}>
          {l}
        </motion.p>
      ))}
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 + SECRET_LINES.length * 0.35 } }} className="caret text-cream">
        $
      </motion.p>
    </div>
  )
}
