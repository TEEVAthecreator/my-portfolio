import { useEffect, useState } from 'react'
import { contact, profile } from '../content'

/** CONTACT: the phone from the desk, held up to the camera. */
export function PhonePanel() {
  const [now, setNow] = useState(() => new Date())
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20_000)
    return () => clearInterval(t)
  }, [])
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })

  const rows: { label: string; value?: string; href?: string }[] = (
    [
    { label: 'Email', value: contact.email, href: contact.email && `mailto:${contact.email}` },
    { label: 'GitHub', value: contact.github?.replace(/^https?:\/\//, ''), href: contact.github },
    { label: 'LinkedIn', value: contact.linkedin?.replace(/^https?:\/\/(www\.)?/, ''), href: contact.linkedin },
    { label: 'Location', value: contact.location },
  ] as { label: string; value?: string; href?: string }[]
  ).filter((r) => r.value || import.meta.env.DEV)

  const copy = async () => {
    if (!contact.email) return
    await navigator.clipboard.writeText(contact.email)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="mx-auto w-[min(320px,100%)] rounded-[42px] bg-[#0f1116] p-2.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-cream/15">
      <div className="relative overflow-hidden rounded-[34px] bg-gradient-to-b from-forest to-navy px-5 pb-8 pt-3 text-cream">
        <div className="flex items-center justify-between font-mono text-[11px] text-cream/80">
          <span>{time}</span>
          <span className="h-5 w-20 rounded-full bg-black" aria-hidden />
          <span>TEVA//</span>
        </div>

        <div className="mt-7 flex flex-col items-center text-center">
          <img src={profile.portrait} alt="" className="h-20 w-20 rounded-full object-cover ring-2 ring-cream/30" />
          <h2 className="mt-3 font-display text-2xl">{profile.alias}</h2>
          <p className="text-sm text-cream/70">
            {profile.name}, {profile.role.toLowerCase()} in {profile.location.split(',')[0]}
          </p>
        </div>

        <div className="mt-6 flex gap-2 text-center text-[12px] font-medium">
          {rows.filter((r) => r.label !== 'Location').map((r) =>
            r.href ? (
              <a key={r.label} href={r.href} target={r.label === 'Email' ? undefined : '_blank'} rel="noreferrer" className="flex-1 rounded-xl bg-cream/10 py-2.5 transition-colors hover:bg-cream/20">
                {r.label}
              </a>
            ) : (
              <span key={r.label} className="flex-1 rounded-xl bg-cream/5 py-2.5 text-cream/35" title="Not added yet">
                {r.label}
              </span>
            ),
          )}
        </div>

        <ul className="mt-5 divide-y divide-cream/10 rounded-2xl bg-cream/[0.06] px-4">
          {rows.map((r) => (
            <li key={r.label} className="py-3">
              <p className="font-mono text-[10px] text-sage">{r.label.toLowerCase()}</p>
              {r.value ? (
                r.href ? (
                  <a href={r.href} target={r.label === 'Email' ? undefined : '_blank'} rel="noreferrer" className="break-all text-[15px] hover:text-amber">
                    {r.value}
                  </a>
                ) : (
                  <p className="text-[15px]">{r.value}</p>
                )
              ) : (
                <p className="text-[14px] italic text-cream/45">Not added yet</p>
              )}
            </li>
          ))}
        </ul>

        {contact.email && (
          <button onClick={copy} className="mt-4 w-full rounded-xl bg-amber py-2.5 text-sm font-medium text-navy hover:brightness-105">
            {copied ? 'Email copied' : 'Copy email address'}
          </button>
        )}
      </div>
    </div>
  )
}
