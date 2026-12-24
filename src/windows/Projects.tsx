import { visibleProjects as projects, type Project } from '../content'
import { Icon } from '../desktop/icons'
import { Address, Btn, Doc, H2, Missing, Signature, Toolbar } from './Doc'

/** The Projects folder: one document per project. */
export function Projects({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div className="flex h-full flex-col">
      <Toolbar>
        <Address path="C:\TEVA\Projects" />
        <span className="text-ink/60">{projects.length} items</span>
      </Toolbar>
      <div className="flex-1 overflow-y-auto bg-white">
        <table className="w-full border-collapse text-left text-[12.5px]">
          <thead className="sticky top-0 bg-chrome text-ink/80">
            <tr>
              <th className="bevel px-3 py-1 font-normal">Name</th>
              <th className="bevel hidden px-3 py-1 font-normal sm:table-cell">Type</th>
              <th className="bevel px-3 py-1 font-normal">When</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id} className="cursor-pointer hover:bg-select hover:text-white" onClick={() => onOpen(`project:${p.id}`)}>
                <td className="px-3 py-1.5">
                  <button className="flex items-center gap-2 text-left" onClick={() => onOpen(`project:${p.id}`)}>
                    <Icon name="doc" size={20} />
                    <span className="font-semibold">{p.name}</span>
                  </button>
                </td>
                <td className="hidden px-3 py-1.5 sm:table-cell">{p.org ?? 'Personal project'}</td>
                <td className="whitespace-nowrap px-3 py-1.5 font-mono text-[11.5px]">{p.period ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-4 py-3 text-[12px] text-ink/55">Open a document to read the problem, what I built, and the result.</p>
      </div>
    </div>
  )
}

export function ProjectDoc({ p }: { p: Project }) {
  return (
    <div className="flex h-full flex-col">
      <Toolbar>
        {p.demo && <Btn href={p.demo}>Open live</Btn>}
        {p.github && <Btn href={p.github}>View code</Btn>}
        {p.internal && !p.demo && !p.github && <span className="text-ink/60">Company product: no public code or demo.</span>}
      </Toolbar>
      <Doc>
        <p className="font-mono text-[11px] text-ink/60">{[p.org, p.period].filter(Boolean).join(' / ')}</p>
        <h1 className="text-[24px] font-bold leading-tight">{p.name}</h1>
        {p.overview ? <p className="mt-2 max-w-[66ch] text-[14px]">{p.overview}</p> : <Missing>Overview not written yet.</Missing>}

        {p.facts?.length ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.facts.map((f) => (
              <li key={f} className="bevel-in bg-[#f7f7f2] px-3 py-1.5 font-pixel text-[18px] text-title">
                {f}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3">
            <Missing>Add 2–3 short facts with numbers (facts: [...]).</Missing>
          </p>
        )}

        <Part title="The problem" show={!!p.problem} missing="Problem statement not written yet.">
          <p className="max-w-[66ch]">{p.problem}</p>
        </Part>
        <Part title="What I built" show={!!p.contribution?.length} missing="Contribution not written yet.">
          <ul className="max-w-[66ch] list-disc space-y-1.5 pl-5">
            {p.contribution?.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Part>
        <Part title="Result" show={!!p.result} missing="Result not written yet: what changed for the people using it?">
          <p className="max-w-[66ch] font-semibold">{p.result}</p>
        </Part>
        <Part title="Architecture" show={!!p.architecture} missing="Architecture notes not written yet.">
          <p className="max-w-[66ch]">{p.architecture}</p>
        </Part>
        <Part title="Stack" show={!!p.stack?.length} missing="Stack not listed yet.">
          <ul className="flex flex-wrap gap-1.5">
            {p.stack?.map((s) => (
              <li key={s} className="bevel bg-chrome px-2 py-0.5 font-mono text-[11.5px]">
                {s}
              </li>
            ))}
          </ul>
        </Part>
        <Part title="Screenshots" show={!!p.screenshots?.length} missing="No screenshots yet.">
          <div className="grid gap-3 sm:grid-cols-2">
            {p.screenshots?.map((src) => (
              <img key={src} src={`${import.meta.env.BASE_URL}images/projects/${src}`} alt={`${p.name} screenshot`} loading="lazy" className="bevel w-full bg-chrome p-1" />
            ))}
          </div>
        </Part>
        <Signature />
      </Doc>
    </div>
  )
}

function Part({ title, show, missing, children }: { title: string; show: boolean; missing: string; children: React.ReactNode }) {
  if (!show && !import.meta.env.DEV) return null
  return (
    <section>
      <H2>{title}</H2>
      {show ? children : <Missing>{missing}</Missing>}
    </section>
  )
}
