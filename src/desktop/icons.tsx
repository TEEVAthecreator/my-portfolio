import type { ReactElement, SVGProps } from 'react'

// Desktop icons, drawn in the two-tone, dark-edged style of that era's desktops.
const ICONS: Record<string, ReactElement> = {
  folder: (
    <>
      <path d="M3 8a2 2 0 0 1 2-2h8l3 3h12a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#e3b53c" stroke="#9c7616" />
      <path d="M3 13h27v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#f6d35d" stroke="#9c7616" />
    </>
  ),
  person: (
    <>
      <circle cx="16" cy="11" r="6.5" fill="#f1c7a3" stroke="#8a5a3a" />
      <path d="M4 29c1-7 6-10 12-10s11 3 12 10z" fill="#2c6fd6" stroke="#163f86" />
      <path d="M9 9c1-5 5-6 7-6s6 1 7 6c-2-1-4-2-7-2s-5 1-7 2z" fill="#2b2320" />
    </>
  ),
  picture: (
    <>
      <rect x="3" y="5" width="26" height="22" rx="1.5" fill="#f6f1e3" stroke="#8a6d3b" />
      <rect x="6" y="8" width="20" height="16" fill="#7fc1ee" />
      <path d="M6 24c3-6 6-8 9-5 2-5 5-7 11-3v8H6z" fill="#4e9d3b" />
      <circle cx="21" cy="12" r="2.2" fill="#ffe27a" />
    </>
  ),
  books: (
    <>
      <rect x="4" y="6" width="6" height="22" fill="#c2452f" stroke="#6e2316" />
      <rect x="10" y="4" width="6" height="24" fill="#2f6fd6" stroke="#163f86" />
      <rect x="16" y="8" width="6" height="20" fill="#3f9a3f" stroke="#1f5a1f" />
      <path d="M22 9l5-1 3 19-5 1z" fill="#e3b53c" stroke="#8a6410" />
    </>
  ),
  trophy: (
    <>
      <path d="M9 4h14v8a7 7 0 0 1-14 0z" fill="#f3c33c" stroke="#8a6410" />
      <path d="M9 7H5a4 4 0 0 0 4 6M23 7h4a4 4 0 0 1-4 6" fill="none" stroke="#8a6410" strokeWidth="1.5" />
      <path d="M14 18h4v4h-4zM10 23h12v4H10z" fill="#c99a1c" stroke="#8a6410" />
      <rect x="8" y="27" width="16" height="2" fill="#6b4b0f" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="7" width="26" height="18" rx="1.5" fill="#fbfbf4" stroke="#6b7480" />
      <path d="M3 8l13 10 13-10" fill="none" stroke="#2c6fd6" strokeWidth="1.6" />
      <path d="M3 25l10-9M29 25l-10-9" fill="none" stroke="#9aa3ad" />
    </>
  ),
  globe: (
    <>
      <circle cx="16" cy="16" r="12.5" fill="#3f8fe0" stroke="#163f86" />
      <path d="M16 3.5c-5 5-5 20 0 25M16 3.5c5 5 5 20 0 25M3.5 16h25M5.5 10h21M5.5 22h21" fill="none" stroke="#dcefff" strokeWidth="1.2" />
      <path d="M8 9c3 1 4 4 2 6s1 5 4 4 3 3 1 5M20 7c3 2 2 5 4 6s3 3 1 5" fill="none" stroke="#3f9a3f" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  doc: (
    <>
      <path d="M7 3h12l7 7v19H7z" fill="#fff" stroke="#6b7480" />
      <path d="M19 3v7h7" fill="#e6e6e6" stroke="#6b7480" />
      <path d="M10 15h12M10 19h12M10 23h8" stroke="#2c6fd6" strokeWidth="1.4" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="5" width="26" height="22" rx="1.5" fill="#111" stroke="#555" />
      <path d="M7 11l5 4-5 4M14 20h8" fill="none" stroke="#7fe0a0" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
}

export function Icon({ name, size = 32, ...rest }: { name: string; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} strokeWidth="1" aria-hidden {...rest}>
      {ICONS[name] ?? ICONS.doc}
    </svg>
  )
}
