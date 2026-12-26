import type { Choral, Hymn, HymnDetail } from '../types'
import index from '../data/hymnIndex.json'
import sections from '../data/hymnSections.json'
import details from '../data/hymnDetails.json'

const detailMap = details as Record<string, HymnDetail>

export const hymnSections = sections
export const hymns: Hymn[] = (index as [number, string][]).map(([number, title]) => {
  const section = sections.find((s) => number >= s.from && number <= s.to)!
  return { number, title, section: section.name, theme: section.theme, detail: detailMap[number] }
})
export const hymnByNumber = (n: number) => hymns[n - 1]
export const hymnThemes = ['Worship', 'Praise', 'Prayer', 'Faith', 'Hope', 'Second Coming', 'Grace', 'Christian Living', 'Sabbath', 'Thanksgiving']
/** Hymnary.org is a hymn reference library run with Calvin University. */
export const hymnaryUrl = (n: number) => `https://hymnary.org/hymn/SDAH1985/${n}`

/** Everything about a piece of music that people may search for, including its words. */
export const musicText = (c: Choral) => {
  const words = c.hymn ? hymnByNumber(c.hymn)?.detail : undefined
  return [c.title, c.performer, c.composer, c.arranger, c.author, c.language, c.category, c.description, words?.verses.flat().join(' '), words?.refrain?.join(' ')].filter(Boolean).join(' ')
}
/** Title, author and, where the site has them, the words. */
export const hymnText = (h: Hymn) => [h.title, h.detail?.author, h.detail?.tune, h.detail?.verses.flat().join(' '), h.detail?.refrain?.join(' ')].filter(Boolean).join(' ')
