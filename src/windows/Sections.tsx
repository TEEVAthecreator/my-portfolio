import { useEffect, useState } from 'react'
import { achievements, contact, experience, profile, skillShelves, socials } from '../content'
import { Icon } from '../desktop/icons'
import { Address, Btn, Doc, H2, Missing, Signature, Toolbar } from './Doc'

export function Experience() {
  return (
    <Doc>
      <h1 className="text-[20px] font-bold">Experience</h1>
      <ol className="mt-4 border-l-2 border-title/30 pl-5">
        {experience.map((m) => (
          <li key={m.id} className="relative mb-6">
            <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-title shadow" />
            <p className="font-mono text-[11px] text-ink/60">
              {m.kind.toLowerCase()}
              {m.period ? ` / ${m.period}` : ''}
            </p>
            <h2 className="text-[15px] font-bold">{m.title}</h2>
            <p className="text-ink/75">{m.place}</p>
            {m.details?.length ? (
              <ul className="mt-1.5 max-w-[62ch] list-disc space-y-1 pl-5">
                {m.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1">
                <Missing>Details not written yet.</Missing>
              </p>
            )}
          </li>
        ))}
      </ol>
      <Signature />
    </Doc>
  )
}

/** Skills as an "installed programs" list. */
export function Skills() {
  return (
    <div className="flex h-full flex-col">
      <Toolbar>
        <span className="font-semibold">Installed programs</span>
        <span className="text-ink/60">{skillShelves.reduce((n, s) => n + s.items.length, 0)} items</span>
      </Toolbar>
      <div className="grid flex-1 gap-x-6 overflow-y-auto bg-paper px-4 py-3 sm:grid-cols-2">
        {skillShelves.map((s) => (
          <section key={s.shelf} className="mb-3 break-inside-avoid">
            <h2 className="mb-1 border-b border-chrome-dark/60 pb-0.5 text-[13px] font-bold text-heading">{s.shelf}</h2>
            {s.items.length ? (
              <ul>
                {s.items.map((i) => (
                  <li key={i} className="flex items-center gap-2 px-1 py-[3px] hover:bg-select hover:text-white">
                    <span className="bevel grid h-4 w-4 place-items-center bg-chrome text-[9px] font-bold leading-none" aria-hidden>
                      {i[0]}
                    </span>
                    {i}
                  </li>
                ))}
              </ul>
            ) : (
              <Missing>Nothing on this shelf yet.</Missing>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}

export function Achievements() {
  return (
    <Doc>
      <h1 className="text-[20px] font-bold">Achievements</h1>
      {achievements.length ? (
        <ul className="mt-3 divide-y divide-chrome-dark/40">
          {achievements.map((a) => (
            <li key={a.title} className="flex gap-3 py-3">
              <Icon name="trophy" size={28} className="shrink-0" />
              <div>
                <p className="font-mono text-[11px] text-ink/60">{[a.issuer, a.year].filter(Boolean).join(', ')}</p>
                <h2 className="text-[14px] font-bold">
                  {a.link ? (
                    <a href={a.link} target="_blank" rel="noreferrer" className="text-heading underline">
                      {a.title}
                    </a>
                  ) : (
                    a.title
                  )}
                </h2>
                {a.note && <p className="max-w-[60ch]">{a.note}</p>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Missing>No achievements listed yet.</Missing>
      )}
      <Signature />
    </Doc>
  )
}

/** Contact as a new-message window; Send hands the message to the visitor's own email app. */
export function Contact() {
  const [subject, setSubject] = useState('Hello TEVA')
  const [body, setBody] = useState('')
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(t)
  }, [copied])
  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return (
    <div className="flex h-full flex-col">
      <Toolbar>
        <Btn href={mailto}>Send</Btn>
        <Btn
          onClick={() => {
            navigator.clipboard.writeText(contact.email)
            setCopied(true)
          }}
        >
          {copied ? 'Copied' : 'Copy address'}
        </Btn>
        {contact.github && <Btn href={contact.github}>GitHub</Btn>}
        {contact.linkedin && <Btn href={contact.linkedin}>LinkedIn</Btn>}
      </Toolbar>
      <form className="flex min-h-0 flex-1 flex-col bg-paper" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-[4.5rem_1fr] items-center gap-y-1 border-b border-chrome-dark/50 px-3 py-2 text-[12.5px]">
          <label className="text-ink/60">To</label>
          <a href={mailto} className="text-heading underline">
            {profile.alias} &lt;{contact.email}&gt;
          </a>
          <label className="text-ink/60">Where</label>
          <span>{contact.location}</span>
          <label htmlFor="subject" className="text-ink/60">
            Subject
          </label>
          <input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="bevel-in bg-paper px-2 py-0.5" />
        </div>
        <textarea
          aria-label="Message"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a few lines. Send opens it in your email app."
          className="min-h-0 flex-1 resize-none p-3 text-[13px] outline-none"
        />
      </form>
    </div>
  )
}

/** Socials as a little browser with a favourites list. */
export function Socials() {
  const links = socials.filter((s) => s.href || import.meta.env.DEV)
  return (
    <div className="flex h-full flex-col">
      <Toolbar>
        <Address path="teva://favorites" />
      </Toolbar>
      <Doc>
        <h1 className="text-[18px] font-bold">Favorites</h1>
        <ul className="mt-2 divide-y divide-chrome-dark/40">
          {links.map((s) => (
            <li key={s.label} className="py-2.5">
              {s.href ? (
                <a href={s.href} target="_blank" rel="noreferrer" className="group flex items-start gap-3">
                  <Icon name="globe" size={22} className="mt-0.5 shrink-0" />
                  <span>
                    <span className="block text-[14px] font-bold text-heading group-hover:underline">{s.label}</span>
                    <span className="block font-mono text-[11px] text-ink/55">{s.href.replace(/^https?:\/\/(www\.)?/, '')}</span>
                    <span className="block">{s.note}</span>
                  </span>
                </a>
              ) : (
                <span className="flex items-start gap-3 opacity-60">
                  <Icon name="globe" size={22} className="mt-0.5 shrink-0" />
                  <span>
                    <span className="block text-[14px] font-bold">{s.label}</span>
                    <Missing>Link not added yet.</Missing>
                  </span>
                </span>
              )}
            </li>
          ))}
        </ul>
        <H2>Also here</H2>
        <p>This desktop itself: made by {profile.alias}// in Cairo, in React.</p>
      </Doc>
    </div>
  )
}
