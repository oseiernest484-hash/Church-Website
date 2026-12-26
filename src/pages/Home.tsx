import { useMemo } from 'react'
import { HandCoins, Radio } from 'lucide-react'
import { Link } from 'react-router-dom'
import seo from '../data/seo.json'
import { dailyVerses, site } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { dayOfYear, toISO } from '../utils/dates'
import { chapterPath } from '../services/bible'
import { pageUrl } from '../utils'
import { EventRow, MinistryCard, NewsCard, SermonCard } from '../components/cards'
import { PlayBadge } from '../components/Media'
import { Photo, PhotoCredit, VideoThumb } from '../components/Photo'
import { SabbathPanel } from '../components/SabbathPanel'
import { LessonCard } from '../components/LessonCard'
import { currentLesson } from '../utils/sabbathSchool'
import { GivingDetails } from '../components/GivingDetails'
import { CopyButton, Heading, Section, ShareButton } from '../components/ui'
import { WeeklyProgramme } from '../components/WeeklyProgramme'
import { Weave } from '../components/Weave'

const resources = [
  { to: '/online-bible', title: 'Online Bible', text: 'Read and explore Scripture.', detail: 'English and Asante Twi, side by side.', action: 'Open the Bible', photo: 'bibleHands' },
  { to: '/hymns', title: 'SDA Hymns', text: 'Explore the Seventh-day Adventist hymnal.', detail: 'Find any of the 695 hymns by number, title or theme.', action: 'Find a hymn', photo: 'choirProcession' },
  { to: '/chorals', title: 'SDA Chorals', text: 'Listen to choir performances and Christian musical presentations.', detail: 'Our choir, practice tunes and sheet music.', action: 'Listen to chorals', photo: 'choirBand' },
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
            <Link to="/live" className="btn btn-line-light"><Radio className="size-5" aria-hidden="true" />Watch Live</Link>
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
        <Photo id="choirSinging" eager sizes="(min-width: 64rem) 50vw, 100vw" className="absolute inset-0 size-full" />
        <PhotoCredit id="choirSinging" className="absolute bottom-0 right-0 max-w-full bg-forest-950/85 px-2 py-0.5" />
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
  const lesson = currentLesson()
  const upcoming = useMemo(() => events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3), [events, today])
  const latest = useMemo(() => [...sermons].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3), [sermons])
  const announcements = useMemo(() => [...news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3), [news])
  const gallery = useCollection('gallery')
  const moments = [...['choirBand', 'flagBearer', 'kneeling', 'praiseTeam'].flatMap((k) => gallery.find((g) => !g.videoId && g.photo === k) ?? []), ...gallery.filter((g) => g.videoId).slice(2, 4)]
  const verse = dailyVerses[dayOfYear() % dailyVerses.length]
  const selected = ['adventist-youth-society', 'pathfinders', 'adventurers', 'women', 'men', 'music'].flatMap((s) => ministries.find((m) => m.slug === s) ?? [])

  return (
    <>
      <Hero />

      <Section labelledBy="message">
        <div className={site.pastor.photo ? 'grid gap-8 md:grid-cols-[2fr_3fr] md:gap-12 lg:gap-16' : 'mx-auto max-w-3xl'}>
          {site.pastor.photo && <Photo id={site.pastor.photo} sizes="(min-width: 48rem) 30rem, 100vw" className="aspect-[4/5] w-full max-w-md self-start rounded-[6px]" />}
          <div>
            <h2 id="message" className="text-3xl sm:text-[2.6rem]">{site.pastor.message ? 'A Message from the Pastor' : 'You have a place among us'}</h2>
            <div className="prose-church mt-5 text-lg">
              {site.pastor.message ? site.pastor.message.split('\n\n').map((t) => <p key={t}>{t}</p>) : (
                <>
                  <p>We are a Seventh-day Adventist congregation in Santasi. We meet every Sabbath to worship God, study the Bible and care for one another.</p>
                  <p>Whether you have followed Jesus for many years or are only beginning to ask questions, you are welcome here.</p>
                </>
              )}
              {site.pastor.message && site.pastor.name && <p><strong className="block font-serif text-xl text-forest-800">{site.pastor.name}</strong>{site.pastor.title}</p>}
            </div>
            <div className="mt-7 flex flex-wrap gap-3"><Link to="/visit" className="btn btn-green">Plan a visit</Link><Link to="/about/leaders" className="btn btn-line">Meet our leaders</Link></div>
          </div>
        </div>
      </Section>

      <Section tone="mist" labelledBy="worship">
        <Heading id="worship" title="Worship with us" intro="Seventh-day Adventists keep the Sabbath from sunset on Friday to sunset on Saturday." action={{ to: '/visit', label: 'Plan your visit' }} />
        <div className="grid gap-8 lg:grid-cols-[5fr_7fr]">
          <SabbathPanel className="self-start" />
          <WeeklyProgramme details className="self-start" />
        </div>
      </Section>

      {lesson && (
        <Section labelledBy="lesson">
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 id="lesson" className="text-3xl sm:text-4xl">Sabbath School 2027</h2>
              <p className="mt-3 text-lg">Study this week’s lesson at home, then talk about it in class on Sabbath at 9:00 am. Open each Bible reading in English or Asante Twi.</p>
              <Link to="/sabbath-school" className="btn btn-line mt-6">See all the lessons</Link>
            </div>
            <LessonCard lesson={lesson} current />
          </div>
        </Section>
      )}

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
        <Heading id="sermons" title="Recent recordings" intro="Watch the latest services from our YouTube channel." action={{ to: '/sermons', label: 'See all recordings' }} />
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

      <Section tone="mist" labelledBy="moments">
        <Heading id="moments" title="Photographs and videos" intro="Moments from our own church family." action={{ to: '/gallery', label: 'Open the gallery' }} />
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {moments.map((g) => (
            <li key={g.id} className={g.videoId ? 'col-span-2' : undefined}>
              <Link to={`/gallery?album=${encodeURIComponent(g.album ?? '')}`} className="group relative block overflow-hidden rounded-[6px]" aria-label={`${g.videoId ? 'Video' : 'Photograph'}: ${g.caption}`}>
                {g.videoId ? <><VideoThumb videoId={g.videoId} photo={g.photo} className="h-44 w-full sm:h-56" /><PlayBadge small /></> : <Photo id={g.photo} alt="" sizes="(min-width: 64rem) 20rem, 50vw" className="h-44 w-full sm:h-56" />}
              </Link>
              {g.videoId && <p className="mt-1.5 leading-snug">{g.caption}</p>}
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="giving">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="giving" className="flex items-center gap-3 text-3xl sm:text-4xl"><HandCoins className="size-9 shrink-0 text-gold-700" aria-hidden="true" />Giving</h2>
            <p className="mt-3 text-lg">Tithes and offerings support the spread of the gospel, our ministries and people in need. You may give during any worship service, or by mobile money.</p>
            <Link to="/giving" className="btn btn-green mt-6">Learn about giving</Link>
          </div>
          <GivingDetails />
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
            <Photo id="churchMembers" sizes="(min-width: 64rem) 36rem, 100vw" className="aspect-[3/2] w-full rounded-[6px]" />
            <figcaption className="mt-2 text-muted"><PhotoCredit id="churchMembers" /></figcaption>
          </figure>
        </div>
      </Section>
    </>
  )
}
