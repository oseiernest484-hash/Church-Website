import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Heart, Music2, ScrollText } from 'lucide-react'
import seo from '../data/seo.json'
import { useDebounced, useLocalStorage, usePageMeta } from '../hooks'
import { hymns, hymnSections, hymnText, hymnThemes } from '../services/hymns'
import { cx, matches, plural } from '../utils'
import { EmptyState, PageHeader, ResultCount, SearchField, SelectField } from '../components/ui'

const PAGE = 60

export default function Hymns() {
  usePageMeta(...(seo['/hymns'] as [string, string]))
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const q = useDebounced(query, 120)
  const theme = params.get('theme') ?? 'All'
  const section = params.get('section') ?? 'All'
  const show = params.get('show') ?? 'all'
  const [favourites, setFavourites] = useLocalStorage<number[]>('hymns.favourites', [])
  const [limit, setLimit] = useState(PAGE)

  const set = (key: string, value: string, off: string) => {
    const p = new URLSearchParams(params)
    if (value === off) p.delete(key)
    else p.set(key, value)
    if (key === 'theme') p.delete('section')
    setParams(p, { replace: true })
    setLimit(PAGE)
  }

  const list = useMemo(() => {
    const number = /^\s*#?(\d{1,3})\s*$/.exec(q)?.[1]
    return hymns
      .filter((h) =>
        (theme === 'All' || h.theme === theme) && (section === 'All' || h.section === section) &&
        (show !== 'favourites' || favourites.includes(h.number)) && (show !== 'words' || h.detail) && (show !== 'audio' || h.detail?.audio) &&
        (number ? String(h.number).startsWith(String(Number(number))) : matches(q, hymnText(h))))
      .sort((a, b) => (number ? Number(b.number === Number(number)) - Number(a.number === Number(number)) || a.number - b.number : a.number - b.number))
  }, [q, theme, section, show, favourites])

  const reset = () => { setQuery(''); setParams({}, { replace: true }); setLimit(PAGE) }

  return (
    <>
      <PageHeader title="SDA Hymns" intro="Find any of the 695 hymns in the Seventh-day Adventist Hymnal (1985)." photo="choirProcession" compact />
      <div className="border-b border-line bg-mist py-7">
        <div className="wrap grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.300fr_1.200fr]">
          <SearchField value={query} onChange={(v) => { setQuery(v); setLimit(PAGE) }} label="Hymn number, title or words" placeholder="524 or Amazing Grace" />
          <SelectField label="Theme" value={theme} onChange={(v) => set('theme', v, 'All')} options={['All', ...hymnThemes]} />
          <SelectField label="Hymnal section" value={section} onChange={(v) => set('section', v, 'All')} options={['All', ...hymnSections.filter((s) => theme === 'All' || s.theme === theme).map((s) => s.name)]} />
          <SelectField label="Show" value={show} onChange={(v) => set('show', v, 'all')} options={[{ value: 'all', label: 'All hymns' }, { value: 'favourites', label: 'My favourites' }, { value: 'words', label: 'Hymns with words' }, { value: 'audio', label: 'Hymns with audio' }]} />
        </div>
      </div>
      <div className="wrap py-10">
        <ResultCount>{plural(list.length, 'hymn')}</ResultCount>
        {list.length === 0 ? (
          <div className="mt-4">
            {show === 'favourites' && !favourites.length
              ? <EmptyState title="No favourite hymns yet" onReset={reset} resetLabel="Show all hymns"><p>Select the heart beside any hymn to keep it here on this device.</p></EmptyState>
              : <EmptyState title="No hymn matches your search" onReset={reset}><p>Try the hymn number, or one or two words from the title.</p></EmptyState>}
          </div>
        ) : (
          <ul className="mt-4 grid gap-x-10 border-t border-line md:grid-cols-2">
            {list.slice(0, limit).map((h) => {
              const fav = favourites.includes(h.number)
              return (
                <li key={h.number} className="relative flex items-center gap-4 border-b border-line py-3">
                  <span className="w-14 shrink-0 text-right font-serif text-2xl font-bold text-forest-700">{h.number}</span>
                  <div className="min-w-0 flex-1">
                    <Link to={`/hymns/${h.number}`} className="block font-serif text-xl leading-snug after:absolute after:inset-y-0 after:left-0 after:right-14 hover:underline">{h.title}</Link>
                    <p className="flex flex-wrap items-center gap-x-4 text-base text-muted">
                      {h.section}
                      {h.detail && <span className="inline-flex items-center gap-1"><ScrollText className="size-4" aria-hidden="true" />Words</span>}
                      {h.detail?.audio && <span className="inline-flex items-center gap-1"><Music2 className="size-4" aria-hidden="true" />Tune</span>}
                    </p>
                  </div>
                  <button type="button" className="icon-btn" aria-pressed={fav} aria-label={`${fav ? 'Remove' : 'Add'} hymn ${h.number} ${fav ? 'from' : 'to'} favourites`} onClick={() => setFavourites((p) => (fav ? p.filter((n) => n !== h.number) : [...p, h.number]))}>
                    <Heart className={cx('size-5', fav && 'fill-gold-500 text-gold-700')} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {list.length > limit && <div className="mt-8 text-center"><button type="button" className="btn btn-line" onClick={() => setLimit((l) => l + 120)}>Show more hymns</button></div>}
        <div className="mt-14 max-w-3xl text-muted">
          <h2 className="text-2xl">About the words and music</h2>
          <p className="mt-2">Many hymns in the hymnal are still under copyright, so this index does not print their words. Words are shown for {hymns.filter((h) => h.detail).length} hymns whose texts are in the public domain. For the others, each hymn page links to Hymnary.org, a hymn reference library.</p>
          <p className="mt-2">Titles and numbers follow the 1985 hymnal. Themes were grouped for this website and are not part of the hymnal. If you notice an error, please tell the communication team.</p>
        </div>
      </div>
    </>
  )
}
