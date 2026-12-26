import { Link, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { useCollection, usePageMeta } from '../hooks'
import { toISO } from '../utils/dates'
import { EventRow, MinistryIcon } from '../components/cards'
import { Photo } from '../components/Photo'
import { BackLink, PageHeader, Section, Tbc, Value } from '../components/ui'
import { MissingRecord } from '../components/MissingRecord'

const eventCategory: Record<string, string[]> = {
  youth: ['Youth'], music: ['Music'], health: ['Health'], 'community-services': ['Community Outreach'], 'personal-ministries': ['Evangelism'],
  family: ['Special Programmes'], 'sabbath-school': ['Worship'],
}
const morePhotos: Record<string, string[]> = {
  youth: ['smile', 'laptops', 'notes'], men: ['pulpit', 'garden', 'bibleCover'], women: ['smile', 'embrace', 'elders'], children: ['family', 'notes', 'bibleHands'],
  'sabbath-school': ['bibleHands', 'bibleCover', 'classroom'], 'personal-ministries': ['bibleHands', 'embrace', 'handWatch'], health: ['garden', 'elders', 'family'],
  family: ['embrace', 'classroom', 'smile'], communication: ['pulpit', 'handsRaised', 'choir'], music: ['piano', 'handUp', 'handsRaised'],
  'community-services': ['elders', 'women', 'embrace'], education: ['notes', 'laptops', 'bibleHands'],
}

export default function MinistryDetail() {
  const { slug } = useParams()
  const all = useCollection('ministries')
  const events = useCollection('events')
  const m = all.find((x) => x.slug === slug)
  usePageMeta(m?.name ?? 'Ministry not found', m?.summary)
  if (!m) return <MissingRecord title="That ministry was not found" to="/ministries" label="See all ministries" />
  const today = toISO(new Date())
  const upcoming = events.filter((e) => eventCategory[m.slug]?.includes(e.category) && e.date >= today).slice(0, 2)
  const related: [string, string][] = m.slug === 'music' ? [['Listen to chorals', '/chorals'], ['Find a hymn', '/hymns']] : m.slug === 'sabbath-school' ? [['Open the Online Bible', '/online-bible']] : []

  return (
    <>
      <PageHeader title={m.name} intro={m.summary} photo={m.photo} />
      <Section>
        <BackLink to="/ministries">All ministries</BackLink>
        <div className="mt-6 grid gap-12 lg:grid-cols-[7fr_4fr] lg:gap-16">
          <div className="space-y-12 text-lg">
            <section>
              <h2 className="flex items-center gap-3 text-3xl"><span className="text-gold-700"><MinistryIcon name={m.icon} className="size-8" /></span>Purpose</h2>
              <p className="mt-3">{m.purpose}</p>
              {related.length > 0 && <div className="mt-5 flex flex-wrap gap-3">{related.map(([l, to]) => <Link key={to} to={to} className="btn btn-green">{l}</Link>)}</div>}
            </section>
            <section>
              <h2 className="text-3xl">Activities</h2>
              <ul className="mt-4 space-y-2.5">{m.activities.map((a) => <li key={a} className="flex gap-3"><Check className="mt-1 size-5 shrink-0 text-forest-600" aria-hidden="true" />{a}</li>)}</ul>
              <p className="mt-4 text-base text-muted">These activities are typical of this ministry in Adventist churches. The local programme will be confirmed by the ministry leader.</p>
            </section>
            <section>
              <h2 className="text-3xl">Upcoming programmes</h2>
              {upcoming.length ? <div className="mt-4 border-b border-line text-base">{upcoming.map((e) => <EventRow key={e.id} event={e} />)}</div> : <p className="mt-3">Nothing is listed yet. <Link className="link" to="/events">See all church events</Link></p>}
            </section>
            <section>
              <h2 className="text-3xl">Photographs</h2>
              <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">{(morePhotos[m.slug] ?? []).map((p) => <Photo key={p} id={p} sizes="(min-width: 64rem) 16rem, 33vw" className="aspect-square w-full rounded-[4px]" />)}</div>
              <p className="mt-3 text-base text-muted">Demonstration photographs from Unsplash. They do not show members of SDA Santasi. <Link className="link" to="/gallery">Open the gallery</Link></p>
            </section>
          </div>
          <aside className="space-y-8 lg:sticky lg:top-20 lg:self-start">
            <div className="card border-t-4 border-t-gold-500 p-6">
              <h2 className="text-2xl">Get in touch</h2>
              <dl className="mt-4 space-y-4">
                <div><dt className="text-muted">Leader</dt><dd><Value of={m.leader} /></dd></div>
                <div><dt className="text-muted">Contact</dt><dd><Value of={m.contact} /></dd></div>
                <div><dt className="text-muted">Meets</dt><dd><Value of={m.meets} /></dd></div>
              </dl>
              <Link to="/contact" className="btn btn-line mt-6 w-full">Contact the church</Link>
            </div>
            <div className="card p-6">
              <h2 className="text-2xl">Announcements</h2>
              <p className="mt-3">{m.announcement ?? <Tbc>No announcement yet</Tbc>}</p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  )
}
