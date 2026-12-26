import { useCallback } from 'react'
import type { BibleVersion } from '../types'
import { useLocalStorage } from '.'

export interface SavedVerse { slug: string; chapter: number; verse: number; text: string; version: BibleVersion; at: number }
export interface ChapterMark { slug: string; chapter: number; at: number }
export interface VerseNote { slug: string; chapter: number; verse: number; note: string; at: number }

const same = (a: { slug: string; chapter: number; verse?: number }, b: { slug: string; chapter: number; verse?: number }) =>
  a.slug === b.slug && a.chapter === b.chapter && a.verse === b.verse

/** Everything a reader saves in the Bible. It never leaves this device. */
export function useBibleData() {
  const [version, setVersion] = useLocalStorage<BibleVersion>('bible.version', 'kjv')
  const [size, setSize] = useLocalStorage('bible.size', 1)
  const [bookmarks, setBookmarks] = useLocalStorage<ChapterMark[]>('bible.bookmarks', [])
  const [favourites, setFavourites] = useLocalStorage<SavedVerse[]>('bible.favourites', [])
  const [notes, setNotes] = useLocalStorage<VerseNote[]>('bible.notes', [])
  const [history, setHistory] = useLocalStorage<ChapterMark[]>('bible.history', [])
  const [read, setRead] = useLocalStorage<Record<string, number[]>>('bible.read', {})

  const toggleBookmark = (slug: string, chapter: number) =>
    setBookmarks((p) => (p.some((b) => same(b, { slug, chapter })) ? p.filter((b) => !same(b, { slug, chapter })) : [{ slug, chapter, at: Date.now() }, ...p]))

  const toggleFavourite = (v: Omit<SavedVerse, 'at'>) =>
    setFavourites((p) => (p.some((f) => same(f, v)) ? p.filter((f) => !same(f, v)) : [{ ...v, at: Date.now() }, ...p]))

  const saveNote = (n: Omit<VerseNote, 'at'>) =>
    setNotes((p) => {
      const rest = p.filter((x) => !same(x, n))
      return n.note.trim() ? [{ ...n, note: n.note.trim(), at: Date.now() }, ...rest] : rest
    })

  const visit = useCallback(
    (slug: string, chapter: number) => setHistory((p) => [{ slug, chapter, at: Date.now() }, ...p.filter((h) => !same(h, { slug, chapter }))].slice(0, 30)),
    [setHistory],
  )

  const toggleRead = (slug: string, chapter: number) =>
    setRead((p) => {
      const list = p[slug] ?? []
      return { ...p, [slug]: list.includes(chapter) ? list.filter((c) => c !== chapter) : [...list, chapter] }
    })

  return {
    version, setVersion, size, setSize, bookmarks, toggleBookmark, favourites, toggleFavourite, notes, saveNote,
    history, clearHistory: () => setHistory([]), visit, read, toggleRead,
  }
}
