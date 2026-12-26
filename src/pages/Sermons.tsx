import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ListVideo } from 'lucide-react'
import seo from '../data/seo.json'
import { categories } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { useFilters } from '../hooks/useFilters'
import { cx, matches, plural } from '../utils'
import { formatDate } from '../utils/dates'
import { SermonCard } from '../components/cards'
import { FilterBar } from '../components/FilterBar'
import { MediaBlock } from '../components/Media'
import { EmptyState, PageHeader, ResultCount, SampleTag, Section } from '../components/ui'

export default function Sermons() {
  usePageMeta(...(seo['/sermons'] as [string, string]))
  const all = useCollection('sermons')
  const f = useFilters()
  const [params, setParams] = useSearchParams()
  const playlist = params.get('playlist')
  const setPlaylist = (v: string | null) => { const p = new URLSearchParams(params); if (v) p.set('playlist', v); else p.delete('playlist'); setParams(p, { replace: true }) }
  const playlists = useMemo(() => [...new Set(all.map((s) => s.playlist).filter((p): p is string => !!p))].map((name) => ({ name, items: all.filter((s) => s.playlist === name) })), [all])
  const list = useMemo(() => all.filter((s) => (!playlist || s.playlist === playlist) && (f.category === 'All' || s.category === f.category) && matches(f.query, s.title, s.speaker, s.bibleText, s.description, s.category, s.playlist, formatDate(s.date))).sort((a, b) => b.date.localeCompare(a.date)), [all, f.query, f.category, playlist])
  const featured = all.find((s) => s.featured) ?? all[0]
  return (
    <>
      <PageHeader title="Sermons" intro="Watch recorded services, prayer conferences and special days. Speakers are named where their names are available." photo="speakerAtPulpit" />
      <FilterBar query={f.query} onQuery={f.setQuery} category={f.category} onCategory={f.setCategory} options={categories.sermons} label="Search sermons" placeholder="Title, month or Bible text" />
      <Section className="!pt-10">
        {!f.active && !playlist && featured && (
          <div className="mb-16">
            <h2 className="text-3xl">Latest recording</h2>
            <div className="mt-5 grid gap-8 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-12">
              <MediaBlock media={featured.media} title={featured.title} photo={featured.photo} />
              <div>
                <SampleTag show={!!featured.isSample} />
                <h3 className="mt-3 text-3xl sm:text-4xl"><Link className="hover:underline" to={`/sermons/${featured.slug}`}>{featured.title}</Link></h3>
                <p className="mt-2 text-muted">{[featured.bibleText, formatDate(featured.date)].filter(Boolean).join(', ')}</p>
                {featured.speaker && <p className="mt-1">Speaker: {featured.speaker}</p>}
                <p className="mt-4 text-lg">{featured.description}</p>
              </div>
            </div>
          </div>
        )}
        <section aria-labelledby="playlists" className="mb-14">
          <h2 id="playlists" className="text-3xl">Playlists</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {playlists.map((p) => (
              <li key={p.name}>
                <button type="button" aria-pressed={playlist === p.name} onClick={() => setPlaylist(playlist === p.name ? null : p.name)} className={cx('flex min-h-20 w-full items-center gap-4 rounded-[6px] border p-4 text-left', playlist === p.name ? 'border-forest-800 bg-forest-800 text-white' : 'border-line bg-white hover:border-forest-700')}>
                  <ListVideo className="size-7 shrink-0" aria-hidden="true" />
                  <span><span className="block font-serif text-xl leading-tight">{p.name}</span><span className={playlist === p.name ? 'text-forest-100' : 'text-muted'}>{plural(p.items.length, 'recording')}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-3xl">{playlist ?? (f.active ? 'Search results' : 'All recordings')}</h2><ResultCount>{plural(list.length, 'recording')}</ResultCount></div>
        {list.length ? <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{list.map((s) => <SermonCard key={s.id} sermon={s} />)}</div> : <EmptyState title="No recording matches your search" onReset={() => { f.reset(); setPlaylist(null) }}><p>Try a month, such as October, or a different category.</p></EmptyState>}
      </Section>
    </>
  )
}
