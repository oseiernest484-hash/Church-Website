import type { BibleBook, BibleBookText, BibleVersion } from '../types'
import { asset, normalise } from '../utils'
import booksJson from '../data/bibleBooks.json'

export const books = booksJson as BibleBook[]
export const bookBySlug = (slug?: string) => books.find((b) => b.slug === slug)

export interface VersionInfo {
  /** Shown after references, as in "John 3:16 (KJV)". */
  short: string
  name: string
  /** What the menus show. */
  label: string
  note: string
  lang: 'en' | 'tw'
  /** Explains a verse number that has no text of its own. */
  gap: string
  /** Credit that the licence requires beside the text. */
  credit?: { text: string; licence: string; url: string }
}

const omitted = 'Not in the main text of this translation. Some manuscripts include it, and the King James Version prints it.'

/** Only translations that the church may legally publish belong here. */
export const versions: Record<BibleVersion, VersionInfo> = {
  kjv: { short: 'KJV', name: 'King James Version', label: 'King James Version (KJV)', lang: 'en', gap: omitted, note: 'Public domain text of 1769.' },
  twi: {
    short: 'Asante Twi', name: 'Asante Twi Contemporary Bible', label: 'Asante Twi', lang: 'tw', gap: 'In this translation, these words are part of the verse before.',
    note: '© 1996, 2020 Biblica, Inc., shared under the Creative Commons licence CC BY-SA 4.0.',
    credit: {
      text: 'Asante Twi Contemporary Bible, copyright © 1996, 2020 by Biblica, Inc. The original work by Biblica, Inc. is available for free at www.biblica.com and open.bible. Headings and notes are left out here, and spacing was tidied. Licence:',
      licence: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
  },
  bsb: { short: 'BSB', name: 'Berean Standard Bible', label: 'Berean Standard Bible (BSB)', lang: 'en', gap: omitted, note: 'Modern English, dedicated to the public domain in 2023.' },
  asv: { short: 'ASV', name: 'American Standard Version', label: 'American Standard Version (ASV)', lang: 'en', gap: omitted, note: 'Public domain text of 1901.' },
  ylt: { short: 'YLT', name: 'Young’s Literal Translation', label: 'Young’s Literal Translation (YLT)', lang: 'en', gap: omitted, note: 'Public domain text of 1898. It follows the Hebrew and Greek word order closely.' },
}
export const isVersion = (v: string | null | undefined): v is BibleVersion => !!v && Object.hasOwn(versions, v)
export const versionOptions = Object.entries(versions).map(([value, v]) => ({ value, label: v.label }))

/** Copyrighted versions. We may link to them, but not publish them without the owner's permission. */
export const linkedVersions = ['NIV', 'NLT', 'NKJV', 'ESV', 'AMP', 'MSG', 'ISV']
export const linkedVersionUrl = (book: BibleBook, chapter: number, code: string) =>
  `https://www.biblegateway.com/passage/?search=${encodeURIComponent(`${book.name} ${chapter}`)}&version=${code}`

const cache = new Map<string, Promise<BibleBookText>>()

/** Each book is a separate small file, so readers only download what they open. */
export function loadBook(version: BibleVersion, slug: string): Promise<BibleBookText> {
  const key = `${version}/${slug}`
  let hit = cache.get(key)
  if (!hit) {
    hit = fetch(asset(`bible/${key}.json`)).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${key}`)
      return r.json() as Promise<BibleBookText>
    })
    hit.catch(() => cache.delete(key))
    cache.set(key, hit)
  }
  return hit
}

export const bookLabel = (book: BibleBook, version?: BibleVersion) =>
  version === 'twi' ? book.twi : book.slug === 'psalms' ? 'Psalm' : book.name
export const refLabel = (book: BibleBook, chapter: number, verse?: number, end?: number, version?: BibleVersion) =>
  `${bookLabel(book, version)} ${chapter}${verse ? `:${verse}${end && end !== verse ? `-${end}` : ''}` : ''}`

export const chapterPath = (slug: string, chapter: number, verse?: number, version?: BibleVersion) => {
  const q = new URLSearchParams()
  if (verse) q.set('verse', String(verse))
  if (version) q.set('version', version)
  const s = q.toString()
  return `/online-bible/${slug}/${chapter}${s ? `?${s}` : ''}`
}

const aliases: Record<string, string> = {
  gn: 'genesis', ex: 'exodus', lv: 'leviticus', nm: 'numbers', dt: 'deuteronomy', jsh: 'joshua', jdg: 'judges', jgs: 'judges',
  ps: 'psalms', psa: 'psalms', pss: 'psalms', psalm: 'psalms', prv: 'proverbs', qoh: 'ecclesiastes', songs: 'song-of-solomon',
  songofsongs: 'song-of-solomon', sos: 'song-of-solomon', is: 'isaiah', jer: 'jeremiah', ezk: 'ezekiel', dn: 'daniel',
  mt: 'matthew', mk: 'mark', mrk: 'mark', lk: 'luke', jn: 'john', jhn: 'john', jo: 'john', rm: 'romans', phm: 'philemon',
  phlm: 'philemon', php: 'philippians', phil: 'philippians', jm: 'james', jas: 'james', jud: 'jude', judg: 'judges', rv: 'revelation',
  apocalypse: 'revelation', '1jn': '1-john', '2jn': '2-john', '3jn': '3-john', '1pt': '1-peter', '2pt': '2-peter',
}

export interface Reference {
  book: BibleBook
  chapter: number
  verse?: number
  endVerse?: number
}

const foldTwi = (s: string) => s.toLowerCase().replace(/ɛ/g, 'e').replace(/ɔ/g, 'o')

/** Understands "John 3:16", "ps 23", "1 Cor 13:4-7", "II Tim 3 16", "Yohane 3:16" and similar. */
export function parseReference(input: string): Reference | null {
  const text = foldTwi(input)
    .trim()
    .replace(/^(first|1st|i)\s+(?=[a-z])/, '1 ')
    .replace(/^(second|2nd|ii)\s+(?=[a-z])/, '2 ')
    .replace(/^(third|3rd|iii)\s+(?=[a-z])/, '3 ')
    .replace(/[–—]/g, '-')
  const m = /^([1-3]?\s*[a-z][a-z\s.]*?)\s*(\d+)?(?:\s*[:.v\s]\s*(\d+))?(?:\s*-\s*(\d+))?$/.exec(text)
  if (!m) return null
  const name = m[1].replace(/[\s.]/g, '')
  if (name.replace(/\d/g, '').length < 2) return null
  const slug = aliases[name]
  const book =
    (slug && bookBySlug(slug)) ||
    books.find((b) => b.slug.replace(/-/g, '') === name) ||
    books.find((b) => foldTwi(b.twi).replace(/\s/g, '') === name) ||
    books.find((b) => b.slug.replace(/-/g, '').startsWith(name))
  if (!book) return null
  // A bare word is only treated as a book when it is a full match, so "hope" stays a keyword search.
  if (!m[2] && !slug && book.slug.replace(/-/g, '') !== name && foldTwi(book.twi).replace(/\s/g, '') !== name) return null
  let chapter = Number(m[2] ?? 1)
  let verse = m[3] ? Number(m[3]) : undefined
  // "Jude 3" means verse 3, because Jude has only one chapter.
  if (book.chapters === 1 && chapter > 1 && !verse) [chapter, verse] = [1, chapter]
  if (chapter < 1 || chapter > book.chapters) return null
  return { book, chapter, verse, endVerse: m[4] ? Number(m[4]) : undefined }
}

export interface VerseHit {
  book: BibleBook
  chapter: number
  verse: number
  text: string
}
export type SearchScope = 'all' | 'old' | 'new' | (string & {})

export async function searchBible(
  query: string,
  version: BibleVersion,
  scope: SearchScope,
  onProgress: (done: number, total: number) => void,
  signal: AbortSignal,
): Promise<{ hits: VerseHit[]; total: number }> {
  const phrase = /^["“](.+)["”]$/.exec(query.trim())
  const terms = phrase ? [normalise(phrase[1])] : normalise(query).split(' ').filter(Boolean)
  if (!terms.length) return { hits: [], total: 0 }
  const list = books.filter((b) => scope === 'all' || b.testament === scope || b.slug === scope)
  const found: VerseHit[][] = []
  let done = 0
  let total = 0
  const LIMIT = 300
  for (let i = 0; i < list.length; i += 8) {
    const batch = list.slice(i, i + 8)
    const texts = await Promise.all(batch.map((b) => loadBook(version, b.slug)))
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError')
    texts.forEach((t, j) => {
      const hits: VerseHit[] = []
      t.chapters.forEach((verses, c) =>
        verses.forEach((text, v) => {
          const hay = ` ${normalise(text)}`
          if (terms.every((w) => hay.includes(` ${w}`))) {
            total++
            if (total <= LIMIT) hits.push({ book: batch[j], chapter: c + 1, verse: v + 1, text })
          }
        }),
      )
      found.push(hits)
    })
    done += batch.length
    onProgress(done, list.length)
  }
  return { hits: found.flat(), total }
}

export interface ReadingPlan {
  id: string
  title: string
  description: string
  days: number
  /** Each track is read side by side, a little every day. */
  tracks: string[][]
}
const slugs = (from: string, to: string) => books.slice(books.findIndex((b) => b.slug === from), books.findIndex((b) => b.slug === to) + 1).map((b) => b.slug)
export const readingPlans: ReadingPlan[] = [
  { id: 'gospels', title: 'The Gospels', days: 30, tracks: [slugs('matthew', 'john')], description: 'The life of Jesus, told four times. A good place to begin.' },
  { id: 'psalms-proverbs', title: 'Psalms and Proverbs', days: 60, tracks: [['psalms'], ['proverbs']], description: 'Prayers, songs and wisdom for ordinary days.' },
  { id: 'prophecy', title: 'Daniel and Revelation', days: 17, tracks: [['daniel', 'revelation']], description: 'Two books of prophecy that Adventists have long studied together. Two chapters a day.' },
  { id: 'beginnings', title: 'Genesis and Exodus', days: 45, tracks: [['genesis', 'exodus']], description: 'Creation, the families of Abraham and Jacob, and the journey out of Egypt.' },
  { id: 'new-testament', title: 'The New Testament', days: 90, tracks: [slugs('matthew', 'revelation')], description: 'From Matthew to Revelation in about three months.' },
  { id: 'year', title: 'The whole Bible in a year', days: 365, tracks: [slugs('genesis', 'malachi'), slugs('matthew', 'revelation')], description: 'Some of the Old Testament and some of the New on most days.' },
]

export interface Reading { book: BibleBook; from: number; to: number }
/** What to read on one day of a plan. The first day is 1. */
export function planReading(plan: ReadingPlan, day: number): Reading[] {
  const d = Math.min(Math.max(day, 1), plan.days) - 1
  return plan.tracks.flatMap((track) => {
    const list = track.flatMap((slug) => { const b = bookBySlug(slug)!; return Array.from({ length: b.chapters }, (_, i) => ({ b, c: i + 1 })) })
    const out: Reading[] = []
    for (const { b, c } of list.slice(Math.floor((d * list.length) / plan.days), Math.floor(((d + 1) * list.length) / plan.days))) {
      const last = out[out.length - 1]
      if (last?.book === b) last.to = c
      else out.push({ book: b, from: c, to: c })
    }
    return out
  })
}
export const readingLabel = (r: Reading) => `${refLabel(r.book, r.from)}${r.to > r.from ? `-${r.to}` : ''}`

/** Today in the one-year plan. */
export const readingForDay = (day: number) => planReading(readingPlans[readingPlans.length - 1], day)
