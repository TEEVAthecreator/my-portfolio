import { sectionMeta, sectionOrder, type Section } from '../content'

/** For devices without WebGL: the same objects, laid out flat, opening the same panels. */
export function FallbackRoom({ onSelect, active }: { onSelect: (s: Section) => void; active: boolean }) {
  return (
    <div className="fixed inset-0 overflow-y-auto bg-[radial-gradient(120%_80%_at_30%_20%,#2f4a3e,#171A23)] px-6 pb-28 pt-20">
      <div className={`mx-auto max-w-3xl transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`}>
        <h1 className="font-display text-4xl text-cream">Teva's World</h1>
        <p className="mt-3 max-w-prose text-cream/75">
          This device can't draw the 3D studio, so here is the same room laid out flat. Each object opens the same notes.
        </p>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2">
          {sectionOrder.map((s) => (
            <li key={s}>
              <button
                onClick={() => onSelect(s)}
                className="paper w-full rounded-[3px] p-5 text-left shadow-lg transition-transform hover:-translate-y-0.5"
              >
                <span className="block font-display text-2xl first-letter:uppercase">{sectionMeta[s].object}</span>
                <span className="mt-1 block font-mono text-xs text-walnut">{sectionMeta[s].label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
