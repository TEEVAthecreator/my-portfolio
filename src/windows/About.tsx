import { profile } from '../content'
import { Doc, H2, Signature } from './Doc'

export function About() {
  const facts: [string, string][] = [
    ['Role', `${profile.role} at ${profile.company}`],
    ['Focus', profile.focus],
    ['Studied', profile.education],
    ['Based in', profile.location],
  ]
  return (
    <Doc>
      <div className="flex flex-wrap items-start gap-5">
        <img src={profile.portrait} alt={`Portrait of ${profile.name}`} className="bevel w-[116px] shrink-0 bg-chrome p-1" />
        <div className="min-w-[200px] flex-1">
          <h1 className="text-[22px] font-bold leading-tight">{profile.name}</h1>
          <p className="mt-0.5 text-ink/70">
            goes by <span className="font-mono font-semibold text-ink">{profile.alias}//</span>
          </p>
          <dl className="bevel-in mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 bg-[#f7f7f2] px-3 py-2">
            {facts.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-ink/60">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <p className="mt-5 max-w-[62ch] text-[14px]">{profile.intro}</p>

      <H2>How I work</H2>
      <ul className="max-w-[62ch] space-y-1.5">
        {profile.philosophy.map((p) => (
          <li key={p.word} className="grid grid-cols-[5.5rem_1fr] gap-2">
            <span className="font-pixel text-[16px] text-title">{p.word}</span>
            <span>{p.line}</span>
          </li>
        ))}
      </ul>

      <H2>Outside the editor</H2>
      <ul className="flex flex-wrap gap-1.5">
        {profile.interests.map((i) => (
          <li key={i} className="bevel bg-chrome px-2 py-0.5 text-[12px]">
            {i}
          </li>
        ))}
      </ul>
      <Signature />
    </Doc>
  )
}
