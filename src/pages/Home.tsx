import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import seo from '../data/seo.json'
import { dailyVerses, site } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { dayOfYear, toISO } from '../utils/dates'
import { chapterPath } from '../services/bible'
import { pageUrl } from '../utils'
import { EventRow, MinistryCard, NewsCard, SermonCard } from '../components/cards'
import { Photo, PhotoCredit } from '../components/Photo'
import { SabbathPanel } from '../components/SabbathPanel'
import { CopyButton, Heading, Section, ShareButton, Tbc, Value } from '../components/ui'
import { Weave } from '../components/Weave'

const resources = [
  { to: '/online-bible', title: 'Online Bible', text: 'Read and explore Scripture.', detail: 'All 66 books in the King James Version and a modern English translation.', action: 'Open the Bible', photo: 'bibleHands' },
  { to: '/hymns', title: 'SDA Hymns', text: 'Explore the Seventh-day Adventist hymnal.', detail: 'Find any of the 695 hymns by number, title or theme.', action: 'Find a hymn', photo: 'handUp' },
  { to: '/chorals', title: 'SDA Chorals', text: 'Listen to choir performances and Christian musical presentations.', detail: 'Choirs, quartets, solos and instrumental music.', action: 'Listen to chorals', photo: 'piano' },
]

function Hero() {
  return (
    <section className="on-dark relative bg-forest-900 text-white" aria-labelledby="welcome">
      <div className="wrap lg:min-h-[40rem]">
        <div className="hidden lg:block lg:h-20" />
        <div className="relative z-10 pb-10 pt-9 sm:pt-12 lg:max-w-[46%] lg:pb-20 lg:pr-14 lg:pt-0">
          <h1 id="welcome" className="text-[2.35rem] leading-[1.08] text-white sm:text-5xl xl:text-[3.5rem]">Welcome to <span className="whitespace-nowrap">Seventh-day</span> Adventist Church – Santasi</h1>
          <p className="mt-5 text-xl text-forest-100 sm:text-[1.4rem] sm:leading-snug">Growing in faith, strengthening families and serving our community through Christ.</p>
          <p className="mt-4 text-forest-200">Kumasi, Ghana</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link to="/about" className="btn btn-gold">Explore Our Church</Link>
            <Link to="/sermons" className="btn btn-line-light">Watch Sermons</Link>
            <Link to="/online-bible" className="btn btn-line-light">Online Bible</Link>
          </div>
          <p className="mt-9 font-serif text-xl italic text-gold-300">{site.slogan}</p>
        </div>
      </div>
      <div className="h-7 lg:absolute lg:inset-y-0 lg:right-[50%] lg:h-full lg:w-[4.5rem] xl:w-24">
        <div className="hidden size-full lg:block xl:hidden"><Weave scale={1.286} /></div>
        <div className="hidden size-full xl:block"><Weave scale={1.7143} /></div>
        <div className="size-full lg:hidden"><Weave scale={0.5} direction="across" /></div>
      </div>
      <div className="relative h-72 sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-1/2">
        <Photo id="choir" eager sizes="(min-width: 64rem) 50vw, 100vw" className="absolute inset-0 size-full" />
        <PhotoCredit id="choir" className="absolute bottom-0 right-0 max-w-full bg-forest-950/85 px-2 py-0.5" />
      </div>
    </section>
  )
}

export default function Home() {
  usePageMeta(...(seo['/'] as [string, string]))
  const ministries = useCollection('ministries')
  const sermons = useCollection('sermons')
  const events = useCollection('events')
  const news = useCollection('news')
  const today = toISO(new Date())
  const upcoming = useMemo(() => events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3), [events, today])
  const latest = useMemo(() => [...sermons].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3), [sermons])
  const announcements = useMemo(() => [...news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3), [news])
  const verse = dailyVerses[dayOfYear() % dailyVerses.length]
  const selected = ['youth', 'children', 'women', 'music', 'health', 'community-services'].flatMap((s) => ministries.find((m) => m.slug === s) ?? [])

  return (
    <>
      <Hero />

      <Section labelledBy="message">
        <div className="grid items-center gap-10 lg:grid-cols-[5fr_6fr] lg:gap-16">
          <figure>
            <Photo id="embrace" sizes="(min-width: 64rem) 34rem, 100vw" className="aspect-[4/3] w-full rounded-[6px]" />
            <figcaption className="mt-2 text-muted"><PhotoCredit id="embrace" /></figcaption>
          </figure>
          <div>
            <h2 id="message" className="text-3xl sm:text-[2.6rem]">You have a place among us</h2>
            <div className="prose-church mt-5 text-lg">
              {site.pastor.message ? <p>{site.pastor.message}</p> : (
                <>
                  <p>We are a Seventh-day Adventist congregation in Santasi. We meet every Sabbath to worship God, study the Bible and care for one another.</p>
                  <p>Whether you have followed Jesus for many years or are only beginning to ask questions, you are welcome here.</p>
                  <p>Pastor’s message: <Tbc>To be supplied by the church pastor</Tbc></p>
                </>
              )}
              {site.pastor.name && <p className="font-semibold">{site.pastor.name}, church pastor</p>}
            </div>
            <Link to="/about" className="btn btn-line mt-7">Read about our mission</Link>
          </div>
        </div>
      </Section>

      <Section tone="mist" labelledBy="worship">
        <Heading id="worship" title="Worship with us" intro="Seventh-day Adventists keep the Sabbath from sunset on Friday to sunset on Saturday." action={{ to: '/visit', label: 'Plan your visit' }} />
        <div className="grid gap-8 lg:grid-cols-[5fr_7fr]">
          <SabbathPanel className="self-start" />
          <ul className="card divide-y divide-line self-start px-5 sm:px-7">
            {site.services.map((s) => (
              <li key={s.name} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[1fr_auto]">
                <h3 className="text-xl">{s.name}</h3>
                <p className="sm:text-right">{s.day ?? <Tbc>Day to be confirmed</Tbc>}{s.day && ', '}{s.day && <Value of={s.time ?? <Tbc>time to be confirmed</Tbc>} />}</p>
                <p className="text-muted sm:col-span-2">{s.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section labelledBy="resources">
        <Heading id="resources" title="Our digital resources" intro="Free to use on any phone, tablet or computer." />
        <div className="grid gap-6 lg:grid-cols-3">
          {resources.map((r) => (
            <article key={r.to} className="on-dark flex flex-col overflow-hidden rounded-[6px] bg-forest-900 text-white">
              <Photo id={r.photo} alt="" className="aspect-[16/9] w-full lg:aspect-[4/3]" />
              <div className="h-3.5"><Weave scale={0.25} direction="across" /></div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-3xl text-white">{r.title}</h3>
                <p className="mt-2 text-lg">{r.text}</p>
                <p className="mb-6 mt-1 text-forest-200">{r.detail}</p>
                <Link to={r.to} className="btn btn-gold mt-auto">{r.action}</Link>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section tone="mist" labelledBy="ministries">
        <Heading id="ministries" title="Find your place to serve" intro="There is a ministry for every age and every gift." action={{ to: '/ministries', label: 'See all ministries' }} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{selected.map((m) => <MinistryCard key={m.id} ministry={m} />)}</div>
      </Section>

      <Section labelledBy="sermons">
        <Heading id="sermons" title="Latest sermons" intro="Demonstration entries, until approved church recordings are added." action={{ to: '/sermons', label: 'See all sermons' }} />
        <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{latest.map((s) => <SermonCard key={s.id} sermon={s} />)}</div>
      </Section>

      <section aria-labelledby="scripture" className="on-dark relative bg-forest-900 text-white">
        <div className="h-7"><Weave scale={0.5} direction="across" /></div>
        <div className="wrap py-16 text-center sm:py-24">
          <h2 id="scripture" className="text-xl font-normal text-gold-300">Scripture of the day</h2>
          <blockquote className="scripture mx-auto mt-5 max-w-4xl text-balance text-[1.7rem] !leading-snug sm:text-[2.5rem]">{verse.text}</blockquote>
          <p className="mt-6 text-lg"><Link to={chapterPath(verse.book, verse.chapter, verse.verse)} className="font-semibold underline decoration-gold-400 decoration-2 underline-offset-4">{verse.reference}</Link> (King James Version)</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <CopyButton text={`${verse.text}\n${verse.reference} (KJV)`} label="Copy verse" className="btn btn-line-light btn-small" />
            <ShareButton title={verse.reference} text={`${verse.text}\n${verse.reference} (KJV)`} url={pageUrl(chapterPath(verse.book, verse.chapter, verse.verse))} className="btn btn-line-light btn-small" />
          </div>
        </div>
      </section>

      <Section labelledBy="events">
        <div className="grid gap-14 lg:grid-cols-[7fr_5fr] lg:gap-16">
          <div>
            <Heading id="events" title="Upcoming events" action={{ to: '/events', label: 'Open the calendar' }} />
            <div className="border-b border-line">{upcoming.map((e) => <EventRow key={e.id} event={e} />)}</div>
          </div>
          <div>
            <Heading title="Announcements" action={{ to: '/news', label: 'All news' }} />
            {announcements[0] && <NewsCard article={announcements[0]} />}
            <ul className="mt-6">
              {announcements.slice(1).map((a) => (
                <li key={a.id} className="border-t border-line py-4">
                  <h3 className="text-xl"><Link className="hover:underline" to={`/news/${a.slug}`}>{a.headline}</Link></h3>
                  <p className="text-muted">{a.excerpt}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="mist" labelledBy="invite">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="invite" className="text-4xl sm:text-5xl">Akwaaba. Come and worship with us.</h2>
            <p className="mt-5 text-lg">You do not need to be an Adventist to come, and you do not need to know the hymns. Come as you are, bring your family and stay to meet people afterwards.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/visit" className="btn btn-green">Visit Our Church</Link>
              <Link to="/about/beliefs" className="btn btn-line">What Adventists believe</Link>
            </div>
          </div>
          <figure>
            <Photo id="kumasi" sizes="(min-width: 64rem) 36rem, 100vw" className="aspect-[3/2] w-full rounded-[6px]" />
            <figcaption className="mt-2 text-muted">Adum, central Kumasi. Photograph by <a className="underline" href="https://unsplash.com/photos/RjkZHESUuPw" target="_blank" rel="noreferrer">Reuben Hayfron</a> on Unsplash.</figcaption>
          </figure>
        </div>
      </Section>
    </>
  )
}
