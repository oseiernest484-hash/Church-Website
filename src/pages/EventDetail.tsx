import { Link, useParams } from 'react-router-dom'
import { useCollection, usePageMeta } from '../hooks'
import { pageUrl } from '../utils'
import { formatLongDate, toISO } from '../utils/dates'
import { EventRow, eventTime } from '../components/cards'
import { MissingRecord } from '../components/MissingRecord'
import { BackLink, Notice, PageHeader, Section, ShareButton, Value } from '../components/ui'

export default function EventDetail() {
  const { slug } = useParams()
  const all = useCollection('events')
  const e = all.find((x) => x.slug === slug)
  usePageMeta(e?.title ?? 'Event not found', e?.description)
  if (!e) return <MissingRecord title="That event was not found" to="/events" label="See all events" />
  const today = toISO(new Date())
  const more = all.filter((x) => x.id !== e.id && x.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3)
  return (
    <>
      <PageHeader title={e.title} intro={formatLongDate(e.date)} photo={e.photo} />
      <Section>
        <BackLink to="/events">All events</BackLink>
        <div className="mt-6 grid gap-12 lg:grid-cols-[7fr_4fr] lg:gap-16">
          <div>
            <p className="text-xl">{e.description}</p>
            {e.isSample ? <Notice className="mt-6" title="Sample event">{e.details}</Notice> : <p className="mt-4 text-lg">{e.details}</p>}
          </div>
          <aside>
            <dl className="card divide-y divide-line px-6 [&_dt]:text-muted [&>div]:py-3.5">
              <div><dt>Date</dt><dd>{formatLongDate(e.date)}{e.date < today && ' (past)'}</dd></div>
              <div><dt>Time</dt><dd><Value of={eventTime(e)} /></dd></div>
              <div><dt>Venue</dt><dd><Value of={e.venue} /></dd></div>
              <div><dt>Category</dt><dd><Link className="link" to={`/events?category=${encodeURIComponent(e.category)}`}>{e.category}</Link></dd></div>
            </dl>
            <div className="mt-5"><ShareButton label="Share event" title={e.title} url={pageUrl(`/events/${e.slug}`)} /></div>
          </aside>
        </div>
      </Section>
      <Section tone="mist"><h2 className="mb-5 text-3xl">Coming up</h2><div className="border-b border-line">{more.map((x) => <EventRow key={x.id} event={x} />)}</div></Section>
    </>
  )
}
