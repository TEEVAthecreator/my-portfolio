import { useEffect, useState } from 'react'
import { HEAD_W } from '../desktop/PixelTeva'

const LINES = [
  'C:\\TEVA> whoami',
  'teva, the one who built this desktop',
  '',
  'C:\\TEVA> type notes.txt',
  'You found the back door. Hi.',
  `The hills, the icons and the pixel me are all drawn in code; the face is my real photo, ${HEAD_W} pixels wide.`,
  'Made with React, TypeScript, Tailwind CSS and Framer Motion.',
  'Type //teva anywhere to come back here.',
  '',
  'C:\\TEVA> ',
]

export function Terminal() {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n >= LINES.length) return
    const t = setTimeout(() => setN(n + 1), n === 0 ? 300 : 260)
    return () => clearTimeout(t)
  }, [n])
  return (
    <div className="h-full overflow-y-auto bg-black p-3 font-mono text-[13px] leading-6 text-[#9ff0b4]">
      {LINES.slice(0, n).map((l, i) => (
        <p key={i} className={`${l.startsWith('C:') ? 'text-white' : ''} ${i === n - 1 && i === LINES.length - 1 ? 'caret' : ''}`}>
          {l || '\u00a0'}
        </p>
      ))}
    </div>
  )
}
