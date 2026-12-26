import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Radio } from 'lucide-react'
import seo from '../data/seo.json'
import { site } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { liveNow, nextLive, youtube } from '../utils/live'
import { SermonCard } from '../components/cards'
import { OpenOnYouTube, YouTubeFrame } from '../components/Media'
import { Heading, PageHeader, Section } from '../components/ui'

const nextText = (d: Date) => `${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}, ${d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' })}`

export default function Live() {
  usePageMeta(...(seo['/live'] as [string, string]))
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(t) }, [])
  const on = liveNow(now)
  const [player, setPlayer] = useState<'live' | 'latest' | null>(null)
  const sermons = useCollection('sermons')
  const past = useMemo(() => sermons.filter((s) => s.media.type === 'youtube').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 9), [sermons])
  const latest = past.find((s) => s.playlist === 'Sabbath Worship') ?? past[0]

  return (
    <>
      <PageHeader title="Watch Live" intro="Join us from home, from work or from another country." photo="preaching">
        <a href={youtube.live} target="_blank" rel="noreferrer" className="btn btn-gold"><Radio className="size-5" aria-hidden="true" />Watch Live on YouTube</a>
      </PageHeader>
      <Section>
        <div className="grid gap-10 lg:grid-cols-[7fr_4fr] lg:gap-14">
          <div>
            <p className="mb-4 text-lg" role="status">
              {on ? <strong>It is service time now. The stream may already have started.</strong> : <>Next Sabbath service: <strong>{nextText(nextLive(now))}</strong> (Ghana time)</>}
            </p>
            {player === 'live' ? <YouTubeFrame src={`${youtube.liveEmbed}&autoplay=1`} title="Santasi SDA Church livestream" />
              : player === 'latest' && latest?.media.type === 'youtube' ? (
              <><YouTubeFrame src={`https://www.youtube-nocookie.com/embed/${latest.media.videoId}?autoplay=1&rel=0`} title={latest.title} /><OpenOnYouTube videoId={latest.media.videoId} /></>
            ) : (
              <div className="on-dark flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-[6px] bg-forest-900 p-6 text-center text-white">
                <Radio className="size-10 text-gold-300" aria-hidden="true" />
                <p className="max-w-sm font-serif text-xl sm:text-2xl">{on ? 'Worship with us now' : 'We are not in service at the moment'}</p>
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" className={on ? 'btn btn-green' : 'btn btn-line'} aria-pressed={player === 'live'} onClick={() => setPlayer('live')}>Play the livestream here</button>
              <button type="button" className={on ? 'btn btn-line' : 'btn btn-green'} aria-pressed={player === 'latest'} onClick={() => setPlayer('latest')}>Play our latest service</button>
            </div>
            <p className="mt-3 text-muted">The livestream player works only while the church is streaming. At other times it shows a message from YouTube. If a video does not play here, open it on YouTube.</p>
          </div>
          <aside className="space-y-6">
            <div className="card border-t-4 border-t-gold-500 p-6">
              <h2 className="text-2xl">Livestream schedule</h2>
              <ul className="mt-4 space-y-5">
                {site.live.schedule.map((s) => <li key={s.title}><h3 className="text-xl">{s.title}</h3><p className="font-semibold">{s.when}</p><p className="text-muted">{s.text}</p></li>)}
              </ul>
            </div>
            <div className="card p-6">
              <h2 className="text-2xl">Never miss a service</h2>
              <p className="mt-2">Subscribe and turn on notifications. YouTube will tell you when we go live.</p>
              <a href={youtube.subscribe} target="_blank" rel="noreferrer" className="btn btn-line mt-4 w-full"><Bell className="size-5" aria-hidden="true" />Subscribe on YouTube</a>
              <ul className="mt-4 flex flex-wrap gap-x-5">
                {(['Facebook', 'TikTok'] as const).map((n) => site.social[n] && <li key={n}><a className="link inline-flex min-h-11 items-center" href={site.social[n]!} target="_blank" rel="noreferrer">{n}</a></li>)}
              </ul>
            </div>
          </aside>
        </div>
      </Section>
      <Section tone="mist" labelledBy="past">
        <Heading id="past" title="Past recordings" intro="Services and special programmes from our YouTube channel." action={{ to: '/sermons', label: 'See all recordings' }} />
        <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{past.map((s) => <SermonCard key={s.id} sermon={s} />)}</div>
        <p className="mt-10">Can’t find a service? <a className="link" href={youtube.channel} target="_blank" rel="noreferrer">Look through the whole channel</a>, or <Link className="link" to="/contact">ask us</Link>.</p>
      </Section>
    </>
  )
}
