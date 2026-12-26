import { Link, useParams } from 'react-router-dom'
import { Check, Megaphone } from 'lucide-react'
import { useCollection, usePageMeta } from '../hooks'
import { toISO } from '../utils/dates'
import { leadership, leadershipNote } from '../data'
import { EventRow, MinistryCard, MinistryIcon, TeamCard } from '../components/cards'
import { OpenOnYouTube, YouTube } from '../components/Media'
import { Photo } from '../components/Photo'
import { BackLink, PageHeader, Section, Value } from '../components/ui'
import { MissingRecord } from '../components/MissingRecord'

/** Weekly programmes and events that belong to a ministry. */
const eventSlugs: Record<string, string[]> = {
  men: ['amm-and-womens-ministries'], women: ['amm-and-womens-ministries'], music: ['choir-and-singing-band'], 'sabbath-school': ['sabbath-school', 'vespers', 'bible-studies'], communication: ['divine-service'], youth: ['sabbath-afternoon'], 'adventist-youth-society': ['sabbath-afternoon'],
}
export default function MinistryDetail() {
  const { slug } = useParams()
  const all = useCollection('ministries')
  const events = useCollection('events')
  const m = all.find((x) => x.slug === slug)
  usePageMeta(m?.name ?? 'Ministry not found', m?.summary)
  if (!m) return <MissingRecord title="That ministry was not found" to="/ministries" label="See all ministries" />
  const teams = leadership.groups.flatMap((g) => g.teams).filter((t) => t.ministries.includes(m.slug))
  const today = toISO(new Date())
  const upcoming = events.filter((e) => eventSlugs[m.slug]?.includes(e.slug) && e.date >= today).slice(0, 3)
  const groups = all.filter((x) => x.parent === m.slug)
  const parent = all.find((x) => x.slug === m.parent)
  const clubs = parent ? all.filter((x) => x.parent === m.parent && x.slug !== m.slug) : []
  const related: [string, string][] = m.slug === 'music' ? [['Listen to chorals', '/chorals'], ['Find a hymn', '/hymns']] : m.slug === 'sabbath-school' ? [['See this week’s lesson', '/sabbath-school'], ['Open the Online Bible', '/online-bible']] : []

  return (
    <>
      <PageHeader title={m.name} intro={m.summary} photo={m.photo} />
      <Section>
        {parent ? <BackLink to={`/ministries/${parent.slug}`}>{parent.name}</BackLink> : <BackLink to="/ministries">All ministries</BackLink>}
        <div className="mt-6 grid gap-12 lg:grid-cols-[7fr_4fr] lg:gap-16">
          <div className="space-y-12 text-lg">
            {m.announcement && (
              <section className="card border-t-4 border-t-gold-500 p-6 sm:p-8">
                <h2 className="flex gap-3 text-2xl sm:text-3xl"><Megaphone className="mt-0.5 size-7 shrink-0 text-gold-700" aria-hidden="true" />{m.announcementTitle ?? 'Announcement'}</h2>
                <div className="mt-4 space-y-3">{m.announcement.split('\n\n').map((t) => <p key={t}>{t}</p>)}</div>
                {m.announcementBy && <p className="mt-5"><strong className="block font-serif text-xl text-forest-800">{m.announcementBy}</strong>{m.announcementRole}</p>}
              </section>
            )}
            <section>
              <h2 className="flex items-center gap-3 text-3xl"><span className="text-gold-700"><MinistryIcon name={m.icon} className="size-8" /></span>Purpose</h2>
              <p className="mt-3">{m.purpose}</p>
              {m.about?.map((t) => <p key={t} className="mt-3">{t}</p>)}
              {related.length > 0 && <div className="mt-5 flex flex-wrap gap-3">{related.map(([l, to]) => <Link key={to} to={to} className="btn btn-green">{l}</Link>)}</div>}
            </section>
            {(groups.length > 0 || clubs.length > 0) && (
              <section>
                <h2 className="text-3xl">{groups.length ? 'Groups and clubs' : 'More for young people'}</h2>
                <div className="mt-5 grid gap-5 text-base sm:grid-cols-2">{(groups.length ? groups : clubs).map((x) => <MinistryCard key={x.id} ministry={x} />)}</div>
              </section>
            )}
            {m.videos && (
              <section>
                <h2 className="text-3xl">Watch</h2>
                {m.videos.map((v) => <div key={v.id} className="mt-4"><YouTube videoId={v.id} title={v.title} photo={m.photo} /><p className="mt-2 text-base text-muted">{v.title}</p><OpenOnYouTube videoId={v.id} /></div>)}
              </section>
            )}
            <section>
              <h2 className="text-3xl">Activities</h2>
              <ul className="mt-4 space-y-2.5">{m.activities.map((a) => <li key={a} className="flex gap-3"><Check className="mt-1 size-5 shrink-0 text-forest-600" aria-hidden="true" />{a}</li>)}</ul>
              <p className="mt-4 text-base text-muted">These activities are typical of this ministry in Adventist churches. The local programme will be confirmed by the ministry leader.</p>
            </section>
            <section>
              <h2 className="text-3xl">Upcoming programmes</h2>
              {upcoming.length ? <div className="mt-4 border-b border-line text-base">{upcoming.map((e) => <EventRow key={e.id} event={e} />)}</div> : <p className="mt-3">Nothing is listed yet. <Link className="link" to="/events">See all church events</Link></p>}
            </section>
            {teams.length > 0 && (
              <section>
                <h2 className="text-3xl">{teams.length > 1 ? 'Leaders and teams' : 'Leaders'}</h2>
                <ul className="mt-4 grid gap-4 text-base sm:grid-cols-2">{teams.map((t) => <TeamCard key={t.name} team={t} />)}</ul>
                <p className="mt-3 text-base text-muted">{leadershipNote} <Link className="link" to="/about/leaders">See all church leaders</Link></p>
              </section>
            )}
            {!!m.photos?.length && (
              <section>
                <h2 className="text-3xl">Photographs</h2>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">{m.photos.map((p) => <Photo key={p} id={p} sizes="(min-width: 64rem) 16rem, 50vw" className="aspect-square w-full rounded-[4px]" />)}</div>
                <p className="mt-3 text-base text-muted">From our church in 2024. <Link className="link" to="/gallery">Open the gallery</Link></p>
              </section>
            )}
          </div>
          <aside className="order-first lg:sticky lg:top-20 lg:order-none lg:self-start">
            <div className="card border-t-4 border-t-gold-500 p-6">
              <h2 className="text-2xl">Get in touch</h2>
              <dl className="mt-4 space-y-4">
                <div><dt className="text-muted">{teams.length ? `Leader for ${leadership.year}` : 'Leader'}</dt><dd><Value of={m.leader} /></dd></div>
                {m.contact && <div><dt className="text-muted">Contact</dt><dd>{m.contact}</dd></div>}
                {m.meets && <div><dt className="text-muted">Meets</dt><dd>{m.meets}</dd></div>}
              </dl>
              <Link to="/contact" className="btn btn-line mt-6 w-full">Contact the church</Link>
            </div>
          </aside>
        </div>
      </Section>
    </>
  )
}
