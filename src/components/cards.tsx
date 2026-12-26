import type { Team } from '../data'
import { Link } from 'react-router-dom'
import * as Icons from 'lucide-react'
import type { Choral, ChurchEvent, Ministry, NewsArticle, Sermon } from '../types'
import { dayOfMonth, formatDate, shortMonth, shortWeekday, weekdayName } from '../utils/dates'
import { Photo, VideoThumb } from './Photo'
import { PlayBadge } from './Media'
import { SampleTag, Value } from './ui'

const iconMap = {
  Flame: Icons.Flame, HeartHandshake: Icons.HeartHandshake, Flower2: Icons.Flower2, Baby: Icons.Baby, BookOpen: Icons.BookOpen,
  Megaphone: Icons.Megaphone, HeartPulse: Icons.HeartPulse, House: Icons.House, Radio: Icons.Radio, Music: Icons.Music,
  HandHeart: Icons.HandHeart, GraduationCap: Icons.GraduationCap,
  Compass: Icons.Compass, Sprout: Icons.Sprout,
}
export function MinistryIcon({ name, className = 'size-6' }: { name: string; className?: string }) {
  const Icon = iconMap[name as keyof typeof iconMap] ?? Icons.Users
  return <Icon className={className} aria-hidden="true" />
}

const title = 'text-[1.4rem] leading-tight'
const stretched = "after:absolute after:inset-0 after:content-[''] hover:underline decoration-gold-500 decoration-2 underline-offset-4"

export function MinistryCard({ ministry: m }: { ministry: Ministry }) {
  return (
    <article className="card group relative flex overflow-hidden sm:flex-col">
      <Photo id={m.photo} alt="" sizes="(min-width: 64rem) 25rem, (min-width: 40rem) 50vw, 8rem" className="w-28 shrink-0 sm:aspect-[3/2] sm:w-full" />
      <div className="flex flex-1 gap-4 p-4 sm:p-5">
        <span className="mt-0.5 hidden sm:flex size-11 shrink-0 items-center justify-center rounded-[4px] bg-forest-100 text-forest-800"><MinistryIcon name={m.icon} /></span>
        <div>
          <h3 className={title}><Link to={`/ministries/${m.slug}`} className={stretched}>{m.name}</Link></h3>
          <p className="mt-1.5 text-muted">{m.summary}</p>
        </div>
      </div>
    </article>
  )
}

export function SermonCard({ sermon: s }: { sermon: Sermon }) {
  const action = s.media.type === 'audio' ? 'Listen' : s.media.type === 'none' ? 'Read more' : 'Watch'
  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-[6px]">
        {s.media.type === 'youtube' ? <VideoThumb videoId={s.media.videoId} photo={s.photo} className="aspect-video w-full" /> : <Photo id={s.photo} alt="" className="aspect-video w-full" />}
        {s.media.type !== 'none' && <PlayBadge small />}
        {s.duration && <span className="absolute bottom-2 right-2 rounded-[3px] bg-forest-950/90 px-2 text-base text-white">{s.duration}</span>}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <h3 className={title}>{s.title}</h3>
        <p className="mt-1 text-muted">{[s.bibleText, formatDate(s.date)].filter(Boolean).join(', ')}</p>
        {s.speaker && <p className="mt-1">Speaker: {s.speaker}</p>}
        <p className="mt-2 text-muted">{s.description}</p>
        <div className="mt-auto flex items-center gap-3 pt-4">
          <Link to={`/sermons/${s.slug}`} className="btn btn-green btn-small after:absolute after:inset-0 after:content-['']" aria-label={`${action}: ${s.title}, ${formatDate(s.date)}`}>{action}</Link>
          <SampleTag show={!!s.isSample} />
        </div>
      </div>
    </article>
  )
}

export function ChoralCard({ choral: c }: { choral: Choral }) {
  const action = c.media.type === 'audio' ? 'Listen' : c.media.type === 'none' ? 'View details' : 'Watch'
  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-[6px]">
        {c.media.type === 'youtube' ? <VideoThumb videoId={c.media.videoId} photo={c.photo} className="aspect-[4/3] w-full" /> : <Photo id={c.photo} alt="" className="aspect-[4/3] w-full" />}
        {c.media.type !== 'none' && <PlayBadge small />}
        {c.duration && <span className="absolute bottom-2 right-2 rounded-[3px] bg-forest-950/90 px-2 text-base text-white">{c.duration}</span>}
      </div>
      <div className="flex flex-1 flex-col pt-3.5">
        <h3 className={title}>{c.title}</h3>
        <p className="mt-1 text-muted">{c.performer}</p>
        <p className="text-muted">{[c.category, c.language].filter(Boolean).join(', ')}</p>
        <div className="mt-auto flex items-center gap-3 pt-3.5">
          <Link to={`/chorals/${c.slug}`} className="btn btn-green btn-small after:absolute after:inset-0 after:content-['']" aria-label={`${action}: ${c.title}`}>{action}</Link>
          <SampleTag show={!!c.isSample} />
        </div>
      </div>
    </article>
  )
}

export const eventTime = (e: Pick<ChurchEvent, 'startTime' | 'endTime'>) =>
  e.startTime ? (e.endTime ? `${e.startTime} to ${e.endTime}` : e.startTime) : null

export function EventRow({ event: e }: { event: ChurchEvent }) {
  return (
    <article className="relative grid grid-cols-[4.75rem_1fr] gap-5 border-t border-line py-6 sm:grid-cols-[5.5rem_1fr] sm:gap-7">
      <time dateTime={e.date} className="self-start rounded-[6px] bg-forest-900 py-3 text-center leading-none text-white">
        <span className="block text-base text-forest-200">{shortWeekday(e.date)}</span>
        <span className="my-1.5 block font-serif text-4xl font-bold">{dayOfMonth(e.date)}</span>
        <span className="block text-base text-gold-300">{shortMonth(e.date)}</span>
      </time>
      <div>
        <h3 className={title}><Link to={`/events/${e.slug}`} className={stretched}>{e.title}</Link></h3>
        <p className="mt-1.5">{e.description}</p>
        <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5 text-muted">
          <span>Time: <Value of={eventTime(e)} /></span>
          <span>Venue: <Value of={e.venue} /></span>
          {e.weekday !== undefined && <span>Every {weekdayName(e.weekday)}</span>}
          <span>{e.category}</span>
        </p>
      </div>
    </article>
  )
}

export function NewsCard({ article: a }: { article: NewsArticle }) {
  return (
    <article className="group relative">
      <Photo id={a.photo} alt="" className="aspect-[3/2] w-full rounded-[6px]" />
      <p className="mt-3.5 text-muted">{a.category}, {formatDate(a.date)}</p>
      <h3 className={`${title} mt-1`}><Link to={`/news/${a.slug}`} className={stretched}>{a.headline}</Link></h3>
      <p className="mt-2">{a.excerpt}</p>
      <p className="mt-2 text-muted">{a.author}</p>
    </article>
  )
}

/** A team and its officers, from leadership.json. */
export function TeamCard({ team }: { team: Team }) {
  return (
    <li className="card p-5">
      <h3 className="text-xl leading-snug">{team.name}</h3>
      <dl className="mt-3 space-y-2">{team.officers.map((o) => <div key={o.role}><dt className="text-base leading-tight text-muted">{o.role}</dt><dd className="font-semibold leading-snug">{o.name}</dd></div>)}</dl>
    </li>
  )
}
