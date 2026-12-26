import { useMemo, useState } from 'react'
import { FileMusic } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import seo from '../data/seo.json'
import { categories, musicLanguages, site } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { useFilters } from '../hooks/useFilters'
import { matches, plural } from '../utils'
import { musicText } from '../services/hymns'
import { ChoralCard } from '../components/cards'
import { FilterBar } from '../components/FilterBar'
import { AudioPlayer, MediaBlock } from '../components/Media'
import { Photo } from '../components/Photo'
import { EmptyState, PageHeader, ResultCount, Section, SelectField, Value } from '../components/ui'

export default function Chorals() {
  usePageMeta(...(seo['/chorals'] as [string, string]))
  const all = useCollection('chorals')
  const f = useFilters()
  const [params, setParams] = useSearchParams()
  const language = params.get('language') ?? 'All'
  const show = params.get('show') ?? 'all'
  const set = (key: string, value: string, off: string) => { const p = new URLSearchParams(params); if (value === off) p.delete(key); else p.set(key, value); setParams(p, { replace: true }) }
  const active = f.active || language !== 'All' || show !== 'all'
  const reset = () => { f.reset(); setParams({}, { replace: true }) }
  const sorted = useMemo(() => [...all].sort((a, b) => b.date.localeCompare(a.date)), [all])
  const list = useMemo(() => sorted.filter((c) => (f.category === 'All' || c.category === f.category) && (language === 'All' || c.language === language) && (show !== 'sheet' || c.sheetMusic) && matches(f.query, musicText(c))), [sorted, f.query, f.category, language, show])
  const tracks = useMemo(() => sorted.filter((c) => c.media.type === 'audio'), [sorted])
  const [i, setI] = useState(0)
  const [started, setStarted] = useState(false)
  const track = tracks[Math.min(i, tracks.length - 1)]
  const step = (n: number) => { setStarted(true); setI((x) => (x + n + tracks.length) % tracks.length) }
  const featured = all.find((c) => c.featured) ?? all[0]

  return (
    <>
      <PageHeader title="Santasi SDA Church Chorals" intro="Choirs, quartets, soloists and instruments, offered in praise to God." photo="choirSinging" />
      <FilterBar query={f.query} onQuery={f.setQuery} category={f.category} onCategory={f.setCategory} options={categories.chorals} label="Search chorals" placeholder="Title, words, composer or arranger" />
      <div className="border-b border-line bg-mist pb-6">
        <div className="wrap grid gap-4 sm:grid-cols-2 lg:max-w-3xl lg:mr-auto lg:ml-0">
          <SelectField label="Language" value={language} onChange={(v) => set('language', v, 'All')} options={['All', ...musicLanguages]} />
          <SelectField label="Show" value={show} onChange={(v) => set('show', v, 'all')} options={[{ value: 'all', label: 'All music' }, { value: 'sheet', label: 'Music with sheet music' }]} />
        </div>
      </div>
      <Section className="!pt-10">
        {!active && (
          <>
            <div className="mb-16 grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-14">
              {featured && (
                <div>
                  <h2 className="mb-5 text-3xl">Featured performance</h2>
                  <MediaBlock media={featured.media} title={featured.title} subtitle={featured.performer} photo={featured.photo} />
                  <p className="mt-4 text-lg">{featured.description} <Link className="link" to={`/chorals/${featured.slug}`}>View details</Link></p>
                </div>
              )}
              {track && (
                <div>
                  <h2 className="mb-5 text-3xl">Practice tunes</h2>
                  <p className="-mt-3 mb-4 text-muted">Hymn tunes played by a computer, to help you learn your part. Open a tune for its words and sheet music.</p>
                  <AudioPlayer src={track.media.type === 'audio' ? track.media.src : ''} title={track.title} subtitle={track.performer} autoPlay={started} onPrevious={() => step(-1)} onNext={() => step(1)} />
                  <ol className="mt-3 border-t border-line">
                    {tracks.map((t, k) => (
                      <li key={t.id} className="border-b border-line">
                        <button type="button" aria-current={t.id === track.id ? 'true' : undefined} onClick={() => { setStarted(true); setI(k) }} className={`flex min-h-12 w-full items-center justify-between gap-4 px-2 text-left hover:bg-forest-50 ${t.id === track.id ? 'bg-forest-100 font-semibold' : ''}`}>
                          <span>{t.title}</span><span className="tabular-nums text-muted">{t.duration}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </>
        )}
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-3xl">{active ? 'Search results' : 'All music'}</h2><ResultCount>{plural(list.length, 'item')}</ResultCount></div>
        {list.length ? <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">{list.map((c) => <ChoralCard key={c.id} choral={c} />)}</div> : (
          <EmptyState title={['Twi Songs', 'Ghanaian Songs'].includes(f.category) || !['All', 'English'].includes(language) ? 'No recordings here yet' : 'No music matches your search'} onReset={reset}>
            {['Twi Songs', 'Ghanaian Songs'].includes(f.category) || !['All', 'English'].includes(language)
              ? <p>Do you have a recording of our choir or singing band in Twi or another Ghanaian language? <Link className="link" to="/contact">Tell the music ministry</Link>.</p>
              : <p>Try a line from the song, another title or a different category.</p>}
          </EmptyState>
        )}
      </Section>
      <Section tone="mist" id="choir" labelledBy="choir-heading">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="choir-heading" className="text-4xl">Our choir and music ministry</h2>
            <div className="prose-church mt-5 text-lg">
              <p>The choir leads the congregation in worship and carries the message of Scripture in song. Singers of every level are encouraged to take part.</p>
              <p>Its purpose is to glorify God, support the preaching of the Word and help members grow in their musical gifts.</p>
            </div>
            <h3 className="mt-7 text-2xl">Activities</h3>
            <ul className="mt-2 list-disc space-y-1 pl-6 marker:text-gold-500">{['Special music during Divine Service', 'Songs for evangelistic meetings and visitation', 'Training in voice and music reading', 'Concerts and special programmes'].map((a) => <li key={a}>{a}</li>)}</ul>
            <dl className="mt-7 grid gap-4 sm:grid-cols-2">
              {([['Choir name', site.choir.name], ['Choir leader', site.choir.leader], ['Rehearsal day', site.choir.rehearsalDay], ['Rehearsal time', site.choir.rehearsalTime]] as const).map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd><Value of={v} /></dd></div>)}
            </dl>
            <div className="mt-7 flex flex-wrap gap-3"><Link to="/ministries/music" className="btn btn-green">Music ministry</Link><button type="button" className="btn btn-line" onClick={() => { set('show', 'sheet', 'all'); window.scrollTo({ top: 0 }) }}><FileMusic className="size-5" aria-hidden="true" />Sheet music</button><Link to="/events?category=Music" className="btn btn-line">Special programmes</Link></div>
          </div>
          <div>
            <div className="grid grid-cols-2 gap-3"><Photo id="choirBand" sizes="(min-width: 64rem) 38rem, 100vw" className="col-span-2 aspect-[16/9] w-full rounded-[6px]" /><Photo id="choirProcession" className="aspect-square w-full rounded-[6px]" /><Photo id="choirSinging" className="aspect-square w-full rounded-[6px]" /></div>
            <p className="mt-3 text-muted">Our choir on 28 September 2024. <Link className="link" to="/gallery?category=Choir%20and%20Music">See more in the gallery</Link></p>
          </div>
        </div>
      </Section>
    </>
  )
}
