export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')

/** Turns a path inside /public into a URL that also works under a GitHub Pages sub-path. */
export const asset = (path: string) =>
  /^(https?:)?\/\//.test(path) ? path : `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

/** Lower-cases, strips accents and punctuation. Twi ɛ and ɔ match e and o, for phones without a Twi keyboard. */
export const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ɛ/g, 'e')
    .replace(/ɔ/g, 'o')
    .replace(/[’'`ʼ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** True when every word of the query starts a word somewhere in the text. */
export function matches(query: string, ...fields: (string | null | undefined)[]) {
  const words = normalise(query).split(' ').filter(Boolean)
  if (!words.length) return true
  const haystack = ` ${normalise(fields.filter(Boolean).join(' '))}`
  return words.every((w) => haystack.includes(` ${w}`))
}

/** True in the Android app, which is built from this same code. */
export const isApp = import.meta.env.VITE_APP === 'android'

/** The address to share. Inside the app this is the public website, because the app has no address of its own. */
export const pageUrl = (path: string) =>
  isApp && import.meta.env.VITE_PUBLIC_URL
    ? `${String(import.meta.env.VITE_PUBLIC_URL).replace(/\/+$/, '')}/${path.replace(/^\//, '')}`
    : new URL(asset(path.replace(/^\//, '')), window.location.origin).toString()

export function formatClock(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00'
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`
