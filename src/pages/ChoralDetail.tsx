import { Link, useParams } from 'react-router-dom'
import { useCollection, usePageMeta } from '../hooks'
import { pageUrl } from '../utils'
import { formatDate } from '../utils/dates'
import { ChoralCard } from '../components/cards'
import { MediaBlock } from '../components/Media'
import { MissingRecord } from '../components/MissingRecord'
import { BackLink, Notice, Section, ShareButton, Tbc } from '../components/ui'

export default function ChoralDetail() {
  const { slug } = useParams()
  const all = useCollection('chorals')
  const c = all.find((x) => x.slug === slug)
  usePageMeta(c?.title ?? 'Recording not found', c?.description)
  if (!c) return <MissingRecord title="That recording was not found" to="/chorals" label="See all chorals" />
  return (
    <>
      <Section className="!pt-8">
        <BackLink to="/chorals">All chorals</BackLink>
        <div className="mt-4 grid gap-10 lg:grid-cols-[7fr_4fr] lg:gap-14">
          <div>
            <MediaBlock key={c.id} media={c.media} title={c.title} subtitle={c.performer} photo={c.photo} />
            <h1 className="mt-7 text-4xl sm:text-5xl">{c.title}</h1>
            <p className="mt-4 text-lg">{c.description}</p>
            {c.isSample && <Notice className="mt-6">This is a demonstration entry, not a performance by the church choir.</Notice>}
          </div>
          <aside>
            <dl className="card divide-y divide-line px-6 [&_dt]:text-muted [&>div]:py-3.5">
              <div><dt>Performed by</dt><dd>{c.performer}</dd></div>
              <div><dt>Composer</dt><dd>{c.composer ?? <Tbc>Not yet verified</Tbc>}</dd></div>
              <div><dt>Category</dt><dd><Link className="link" to={`/chorals?category=${encodeURIComponent(c.category)}`}>{c.category}</Link></dd></div>
              <div><dt>Date recorded</dt><dd>{formatDate(c.date)}</dd></div>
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
