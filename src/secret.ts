// Keeps the last few typed characters and reports when they spell the code.
export const SECRET_CODE = '//teva'

export function pushKey(buffer: string, key: string): { buffer: string; matched: boolean } {
  if (key.length !== 1) return { buffer, matched: false } // ignore Shift, Enter, arrows...
  const next = (buffer + key.toLowerCase()).slice(-SECRET_CODE.length)
  return { buffer: next, matched: next === SECRET_CODE }
}
