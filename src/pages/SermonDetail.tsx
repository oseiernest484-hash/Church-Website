import { Link, useParams } from 'react-router-dom'
import { useCollection, usePageMeta } from '../hooks'
import { chapterPath, parseReference } from '../services/bible'
import { pageUrl } from '../utils'
import { formatDate } from '../utils/dates'
import { SermonCard } from '../components/cards'
import { MediaBlock } from '../components/Media'
import { MissingRecord } from '../components/MissingRecord'
import { BackLink, Notice, Section, ShareButton } from '../components/ui'

export default function SermonDetail() {
  const { slug } = useParams()
  const all = useCollection('sermons')
  const s = all.find((x) => x.slug === slug)
  usePageMeta(s ? `${s.title}, ${formatDate(s.date)}` : 'Recording not found', s?.description)
  if (!s) return <MissingRecord title="That recording was not found" to="/sermons" label="See all recordings" />
  const r = parseReference(s.bibleText ?? '')
  const more = all.filter((x) => x.id !== s.id).sort((a, b) => Number(b.playlist === s.playlist) - Number(a.playlist === s.playlist) || b.date.localeCompare(a.date)).slice(0, 3)
  return (
    <>
      <Section className="!pt-8">
        <BackLink to="/sermons">All recordings</BackLink>
        <div className="mt-4 grid gap-10 lg:grid-cols-[7fr_4fr] lg:gap-14">
          <div>
            <MediaBlock key={s.id} media={s.media} title={s.title} photo={s.photo} />
            <h1 className="mt-7 text-4xl sm:text-5xl">{s.title}</h1>
            <p className="mt-4 text-lg">{s.description}</p>
            {s.isSample && <Notice className="mt-6">This is a demonstration entry, not a real sermon recording.</Notice>}
          </div>
          <aside>
            <dl className="card divide-y divide-line px-6 [&_dt]:text-muted [&>div]:py-3.5">
              {s.speaker && <div><dt>Speaker</dt><dd>{s.speaker}{s.speakerRole && <span className="block">{s.speakerRole}</span>}</dd></div>}
              <div><dt>Date</dt><dd>{formatDate(s.date)}</dd></div>
              {s.duration && <div><dt>Length</dt><dd>{s.duration}</dd></div>}
              {s.bibleText && <div><dt>{r ? 'Bible text' : 'Theme'}</dt><dd>{r ? <Link className="link" to={chapterPath(r.book.slug, r.chapter, r.verse)}>{s.bibleText}</Link> : s.bibleText}</dd></div>}
              {s.playlist && <div><dt>Playlist</dt><dd><Link className="link" to={`/sermons?playlist=${encodeURIComponent(s.playlist)}`}>{s.playlist}</Link></dd></div>}
              <div><dt>Category</dt><dd><Link className="link" to={`/sermons?category=${encodeURIComponent(s.category)}`}>{s.category}</Link></dd></div>
            </dl>
            <div className="mt-5"><ShareButton label="Share recording" title={s.title} url={pageUrl(`/sermons/${s.slug}`)} /></div>
          </aside>
        </div>
      </Section>
      <Section tone="mist">
        <h2 className="mb-7 text-3xl">More recordings</h2>
        <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{more.map((x) => <SermonCard key={x.id} sermon={x} />)}</div>
      </Section>
    </>
  )
}
