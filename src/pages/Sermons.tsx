import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import seo from '../data/seo.json'
import { categories } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { useFilters } from '../hooks/useFilters'
import { matches, plural } from '../utils'
import { formatDate } from '../utils/dates'
import { SermonCard } from '../components/cards'
import { FilterBar } from '../components/FilterBar'
import { MediaBlock } from '../components/Media'
import { EmptyState, Notice, PageHeader, ResultCount, SampleTag, Section, Value } from '../components/ui'

export default function Sermons() {
  usePageMeta(...(seo['/sermons'] as [string, string]))
  const all = useCollection('sermons')
  const f = useFilters()
  const list = useMemo(() => all.filter((s) => (f.category === 'All' || s.category === f.category) && matches(f.query, s.title, s.speaker, s.bibleText, s.description, s.category)).sort((a, b) => b.date.localeCompare(a.date)), [all, f.query, f.category])
  const featured = all.find((s) => s.featured) ?? all[0]
  return (
    <>
      <PageHeader title="Sermons" intro="Messages from the Bible for Sabbath and for the rest of the week." photo="pulpit" />
      <FilterBar query={f.query} onQuery={f.setQuery} category={f.category} onCategory={f.setCategory} options={categories.sermons} label="Search sermons" placeholder="Title, speaker or Bible text" />
      <Section className="!pt-10">
        {!f.active && featured && (
          <div className="mb-16">
            <Notice className="mb-8">These are demonstration entries. The video is a short title card for testing playback. Approved church recordings will replace them.</Notice>
            <h2 className="text-3xl">Featured sermon</h2>
            <div className="mt-5 grid gap-8 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-12">
              <MediaBlock media={featured.media} title={featured.title} photo={featured.photo} />
              <div>
                <SampleTag show={featured.isSample} />
                <h3 className="mt-3 text-3xl sm:text-4xl"><Link className="hover:underline" to={`/sermons/${featured.slug}`}>{featured.title}</Link></h3>
                <p className="mt-2 text-muted">{featured.bibleText}, {formatDate(featured.date)}</p>
                <p className="mt-1">Speaker: <Value of={featured.speaker} /></p>
                <p className="mt-4 text-lg">{featured.description}</p>
              </div>
            </div>
          </div>
        )}
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-3xl">{f.active ? 'Search results' : 'Recent sermons'}</h2><ResultCount>{plural(list.length, 'sermon')}</ResultCount></div>
        {list.length ? <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{list.map((s) => <SermonCard key={s.id} sermon={s} />)}</div> : <EmptyState title="No sermon matches your search" onReset={f.reset}><p>Try a Bible book, a speaker’s name or a different category.</p></EmptyState>}
      </Section>
    </>
  )
}
