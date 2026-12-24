import { contact, experience, profile, skillShelves, visibleProjects } from '../content'
import { Btn, Doc, Toolbar } from './Doc'

/** The resume as a document, built from content.ts, printable to PDF from the browser. */
export function CV() {
  const jobs = experience.filter((m) => m.kind === 'Professional')
  const school = experience.filter((m) => m.kind === 'Academic')
  return (
    <div className="flex h-full flex-col">
      <Toolbar>
        <Btn onClick={() => window.print()}>Print / Save as PDF</Btn>
        <span className="text-ink/60">Phone number on request.</span>
      </Toolbar>
      <Doc>
        <header className="border-b-2 border-ink pb-2 text-center">
          <h1 className="text-[24px] font-bold">{profile.name}</h1>
          <p className="text-[12px]">
            <a href={`mailto:${contact.email}`} className="underline">
              {contact.email}
            </a>
            {' · '}
            <a href={contact.github} className="underline" target="_blank" rel="noreferrer">
              GitHub
            </a>
            {contact.linkedin && (
              <>
                {' · '}
                <a href={contact.linkedin} className="underline" target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </>
            )}
            {' · '}
            {contact.location}
          </p>
        </header>

        <Section title="Professional summary">
          <p className="max-w-[80ch]">{profile.summary}</p>
        </Section>

        <Section title="Experience">
          {jobs.map((m) => (
            <Entry key={m.id} title={m.title} place={m.place} period={m.period} bullets={m.details} />
          ))}
        </Section>

        <Section title="Projects">
          {visibleProjects.map((p) => (
            <Entry
              key={p.id}
              title={p.name}
              place={[p.org, p.stack?.slice(0, 4).join(', ')].filter(Boolean).join(' | ')}
              period={p.period}
              bullets={[p.overview, ...(p.contribution ?? [])].filter(Boolean) as string[]}
              link={p.demo}
            />
          ))}
        </Section>

        <Section title="Education">
          {school.map((m) => (
            <Entry key={m.id} title={m.title} place={m.place} period={m.period} bullets={m.details} />
          ))}
        </Section>

        <Section title="Technical skills">
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
            {skillShelves.map((s) => (
              <div key={s.shelf} className="contents">
                <dt className="font-bold">{s.shelf}</dt>
                <dd>{s.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </Doc>
    </div>
  )
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-4">
    <h2 className="mb-1.5 border-b border-ink/60 text-[13px] font-bold uppercase tracking-wide">{title}</h2>
    {children}
  </section>
)

function Entry({ title, place, period, bullets, link }: { title: string; place?: string; period?: string; bullets?: string[]; link?: string }) {
  return (
    <div className="mb-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-[13.5px] font-bold">
          {title}
          {link && (
            <>
              {' '}
              <a href={link} target="_blank" rel="noreferrer" className="font-normal underline">
                {link.replace(/^https?:\/\//, '')}
              </a>
            </>
          )}
        </h3>
        {period && <span className="font-mono text-[11px]">{period}</span>}
      </div>
      {place && <p className="italic text-ink/80">{place}</p>}
      {bullets?.length ? (
        <ul className="ml-5 list-disc">
          {bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
