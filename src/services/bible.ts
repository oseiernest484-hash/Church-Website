import type { BibleBook, BibleBookText, BibleVersion } from '../types'
import { asset, normalise } from '../utils'
import booksJson from '../data/bibleBooks.json'

export const books = booksJson as BibleBook[]
export const bookBySlug = (slug?: string) => books.find((b) => b.slug === slug)

export const versions: Record<BibleVersion, { short: string; name: string; note: string }> = {
  kjv: { short: 'KJV', name: 'King James Version', note: 'Public domain text of 1769.' },
  bsb: { short: 'BSB', name: 'Berean Standard Bible', note: 'Modern English, dedicated to the public domain in 2023.' },
}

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

export const bookLabel = (book: BibleBook) => (book.slug === 'psalms' ? 'Psalm' : book.name)
export const refLabel = (book: BibleBook, chapter: number, verse?: number, end?: number) =>
  `${bookLabel(book)} ${chapter}${verse ? `:${verse}${end && end !== verse ? `-${end}` : ''}` : ''}`

export const chapterPath = (slug: string, chapter: number, verse?: number, version?: BibleVersion) => {
  const q = new URLSearchParams()
  if (verse) q.set('verse', String(verse))
  if (version && version !== 'kjv') q.set('version', version)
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

/** Understands "John 3:16", "ps 23", "1 Cor 13:4-7", "II Tim 3 16" and similar. */
export function parseReference(input: string): Reference | null {
  const text = input
    .trim()
    .toLowerCase()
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
    books.find((b) => b.slug.replace(/-/g, '').startsWith(name))
  if (!book) return null
  // A bare word is only treated as a book when it is a full match, so "hope" stays a keyword search.
  if (!m[2] && !slug && book.slug.replace(/-/g, '') !== name) return null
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

/** One year through the Bible: Old and New Testament chapters shared across 365 days. */
export function readingForDay(day: number): { book: BibleBook; from: number; to: number }[] {
  const d = Math.min(Math.max(day, 1), 365) - 1
  return (['old', 'new'] as const).flatMap((testament) => {
    const list = books.filter((b) => b.testament === testament).flatMap((b) => Array.from({ length: b.chapters }, (_, i) => ({ b, c: i + 1 })))
    const slice = list.slice(Math.floor((d * list.length) / 365), Math.floor(((d + 1) * list.length) / 365))
    const out: { book: BibleBook; from: number; to: number }[] = []
    for (const { b, c } of slice) {
      const last = out[out.length - 1]
      if (last?.book === b) last.to = c
      else out.push({ book: b, from: c, to: c })
    }
    return out
  })
}
