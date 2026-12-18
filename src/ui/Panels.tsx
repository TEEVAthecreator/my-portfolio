import { AnimatePresence, motion } from 'framer-motion'
import { sectionMeta, type Section } from '../content'
import { InformationPanel } from './InformationPanel'
import { PhonePanel } from './PhonePanel'
import { ProjectViewer } from './ProjectViewer'
import { AboutPanel, AchievementsPanel, ExperiencePanel, SecretPanel, SkillsPanel, SocialsPanel } from './sections'

type Props = { open: { section: Section; detail?: string } | null; onClose: () => void }

export function Panels({ open, onClose }: Props) {
  return <AnimatePresence mode="wait">{open && <Panel key={open.section} section={open.section} detail={open.detail} onClose={onClose} />}</AnimatePresence>
}

function Panel({ section, detail, onClose }: { section: Section; detail?: string; onClose: () => void }) {
  if (section === 'projects') return <ProjectViewer onClose={onClose} />
  if (section === 'secret')
    return (
      <motion.div className="fixed inset-0 z-30 grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="w-[min(560px,100%)] overflow-hidden rounded-md bg-navy shadow-2xl ring-1 ring-sage/30">
          <SecretWindow onClose={onClose} />
        </div>
      </motion.div>
    )
  const meta = sectionMeta[section]
  return (
    <InformationPanel title={meta.label} path={meta.path} onClose={onClose} bare={section === 'contact'}>
      {section === 'about' && <AboutPanel />}
      {section === 'experience' && <ExperiencePanel focus={detail} />}
      {section === 'skills' && <SkillsPanel />}
      {section === 'achievements' && <AchievementsPanel />}
      {section === 'contact' && <PhonePanel />}
      {section === 'socials' && <SocialsPanel />}
    </InformationPanel>
  )
}

function SecretWindow({ onClose }: { onClose: () => void }) {
  return (
    <div role="dialog" aria-label="Creator notes" className="p-6">
      <div className="mb-4 flex items-center justify-between font-mono text-[11px] text-cream/70">
        <span>~/.secret</span>
        <button autoFocus onClick={onClose} className="rounded-sm px-2 py-1 hover:bg-cream/10">
          Back to room <kbd className="opacity-60">esc</kbd>
        </button>
      </div>
      <SecretPanel />
    </div>
  )
}
