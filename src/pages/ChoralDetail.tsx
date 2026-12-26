import { Link, useParams } from 'react-router-dom'
import { useCollection, usePageMeta } from '../hooks'
import { pageUrl } from '../utils'
import { hymnByNumber } from '../services/hymns'
import { formatDate } from '../utils/dates'
import { ChoralCard } from '../components/cards'
import { MediaBlock } from '../components/Media'
import { MissingRecord } from '../components/MissingRecord'
import { BackLink, DownloadLink, Section, ShareButton, Tbc } from '../components/ui'

export default function ChoralDetail() {
  const { slug } = useParams()
  const all = useCollection('chorals')
  const c = all.find((x) => x.slug === slug)
  usePageMeta(c?.title ?? 'Recording not found', c?.description)
  if (!c) return <MissingRecord title="That recording was not found" to="/chorals" label="See all chorals" />
  const words = c.hymn ? hymnByNumber(c.hymn).detail : undefined
  return (
    <>
      <Section className="!pt-8">
        <BackLink to="/chorals">All music</BackLink>
        <div className="mt-4 grid gap-10 lg:grid-cols-[7fr_4fr] lg:gap-14">
          <div>
            <MediaBlock key={c.id} media={c.media} title={c.title} subtitle={c.performer} photo={c.photo} />
            <h1 className="mt-7 text-4xl sm:text-5xl">{c.title}</h1>
            <p className="mt-4 text-lg">{c.description}</p>
            {(c.sheetMusic || c.download) && (
              <section className="mt-7" aria-label="Downloads">
                <h2 className="text-2xl">Downloads</h2>
                <div className="mt-3 flex flex-wrap gap-3">
                  {c.sheetMusic && <DownloadLink file={c.sheetMusic} name={`${c.slug}.pdf`} className="btn btn-green">Sheet music (PDF)</DownloadLink>}
                  {c.download && <DownloadLink file={c.download} name={`${c.slug}.mp3`} className="btn btn-line">Audio (MP3)</DownloadLink>}
                </div>
                <p className="mt-3 text-muted">The words and tune are in the public domain, so you may print, copy and share them.</p>
              </section>
            )}
            {words && (
              <section className="mt-10">
                <h2 className="text-2xl">Words</h2>
                <div className="scripture mt-3 grid gap-6 text-lg sm:grid-cols-2">
                  {words.verses.map((v, i) => <p key={i}>{v.map((l) => <span key={l} className="block">{l}</span>)}</p>)}
                  {words.refrain && <p className="italic">{words.refrain.map((l, i) => <span key={i} className="block">{l}</span>)}</p>}
                </div>
                <p className="mt-4"><Link className="link" to={`/hymns/${c.hymn}`}>Open hymn {c.hymn}</Link></p>
              </section>
            )}
          </div>
          <aside>
            <dl className="card divide-y divide-line px-6 [&_dt]:text-muted [&>div]:py-3.5">
              <div><dt>Performed by</dt><dd>{c.performer}</dd></div>
              {(c.composer || c.media.type !== 'youtube') && <div><dt>Composer</dt><dd>{c.composer ?? <Tbc>Not yet verified</Tbc>}</dd></div>}
              {c.author && <div><dt>Words</dt><dd>{c.author}</dd></div>}
              {c.arranger && <div><dt>Arrangement</dt><dd>{c.arranger}</dd></div>}
              {c.language && <div><dt>Language</dt><dd><Link className="link" to={`/chorals?language=${encodeURIComponent(c.language)}`}>{c.language}</Link></dd></div>}
              <div><dt>Category</dt><dd><Link className="link" to={`/chorals?category=${encodeURIComponent(c.category)}`}>{c.category}</Link></dd></div>
              <div><dt>Date</dt><dd>{formatDate(c.date)}</dd></div>
              {c.duration && <div><dt>Duration</dt><dd>{c.duration}</dd></div>}
            </dl>
            <div className="mt-5"><ShareButton label="Share recording" title={c.title} url={pageUrl(`/chorals/${c.slug}`)} /></div>
          </aside>
        </div>
      </Section>
      <Section tone="mist"><h2 className="mb-7 text-3xl">More recordings</h2><div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">{all.filter((x) => x.id !== c.id).slice(0, 4).map((x) => <ChoralCard key={x.id} choral={x} />)}</div></Section>
    </>
  )
}
