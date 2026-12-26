import { useMemo, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import seo from '../data/seo.json'
import { navigation } from '../data'
import { useCollection, useDebounced, usePageMeta } from '../hooks'
import { chapterPath, parseReference, refLabel } from '../services/bible'
import { hymns, hymnText, musicText } from '../services/hymns'
import { matches, plural } from '../utils'
import { formatDate } from '../utils/dates'
import { EmptyState, SearchField } from '../components/ui'

interface Hit { to: string; title: string; text: string }

function Group({ title, hits, all, limit = 5 }: { title: string; hits: Hit[]; all?: { to: string; label: string }; limit?: number }) {
  if (!hits.length) return null
  return (
    <section className="border-t border-line pt-6">
      <h2 className="text-2xl">{title} <span className="font-sans text-lg font-normal text-muted">({hits.length})</span></h2>
      <ul className="mt-2">{hits.slice(0, limit).map((h) => <li key={h.to} className="py-2.5"><Link to={h.to} className="link text-lg">{h.title}</Link><p className="text-muted">{h.text}</p></li>)}</ul>
      {all && hits.length > limit && <Link className="btn btn-line btn-small mt-2" to={all.to}>{all.label}</Link>}
    </section>
  )
}

export default function SiteSearch() {
  usePageMeta(...(seo['/search'] as [string, string]))
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const d = useDebounced(q, 150).trim()
  const sermons = useCollection('sermons'), chorals = useCollection('chorals'), events = useCollection('events')
  const news = useCollection('news'), ministries = useCollection('ministries')
  const ref = parseReference(d)
  const e = encodeURIComponent(d)

  const groups = useMemo(() => {
    if (!d) return null
    const number = /^\d{1,3}$/.test(d) ? Number(d) : null
    const pages: Hit[] = [...navigation, { to: '/visit', label: 'Visit Our Church' }, { to: '/giving', label: 'Giving and Stewardship' }, { to: '/sabbath-school', label: 'Sabbath School 2027' }, { to: '/about/leaders', label: 'Church Leaders' }, { to: '/about/beliefs', label: 'Our Beliefs' }, { to: '/online-bible/plans', label: 'Bible Reading Plans' }, { to: '/privacy', label: 'Privacy' }].flatMap((n) => {
      const meta = (seo as Record<string, string[]>)[n.to]
      return matches(d, n.label, meta?.[1]) ? [{ to: n.to, title: n.label, text: meta?.[1] ?? '' }] : []
    })
    return {
      pages,
      hymns: hymns.filter((h) => (number ? h.number === number : matches(d, hymnText(h)))).map((h) => ({ to: `/hymns/${h.number}`, title: `${h.number}. ${h.title}`, text: h.section })),
      sermons: sermons.filter((s) => matches(d, s.title, s.speaker, s.bibleText, s.description, s.category, s.playlist)).map((s) => ({ to: `/sermons/${s.slug}`, title: s.title, text: [s.bibleText, formatDate(s.date)].filter(Boolean).join(', ') })),
      chorals: chorals.filter((c) => matches(d, musicText(c))).map((c) => ({ to: `/chorals/${c.slug}`, title: c.title, text: c.category })),
      events: events.filter((x) => matches(d, x.title, x.description, x.category, x.venue)).map((x) => ({ to: `/events/${x.slug}`, title: x.title, text: `${formatDate(x.date)}, ${x.category}` })),
      news: news.filter((x) => matches(d, x.headline, x.excerpt, x.author, x.body.join(' '))).map((x) => ({ to: `/news/${x.slug}`, title: x.headline, text: x.excerpt })),
      ministries: ministries.filter((m) => matches(d, m.name, m.summary, m.purpose, m.activities.join(' '))).map((m) => ({ to: `/ministries/${m.slug}`, title: m.name, text: m.summary })),
    }
  }, [d, sermons, chorals, events, news, ministries])
  const total = groups ? Object.values(groups).reduce((n, g) => n + g.length, 0) : 0
  const bible: ReactNode = d && (
    <div className="on-dark rounded-[6px] bg-forest-900 p-6 text-white">
      <h2 className="text-2xl text-white">In the Bible</h2>
      <p className="mt-1 text-forest-100">{ref ? `“${d}” looks like a Bible passage.` : `Look for “${d}” in every verse.`}</p>
      <Link className="btn btn-gold mt-4" to={ref ? chapterPath(ref.book.slug, ref.chapter, ref.verse) : `/online-bible/search?q=${e}`}>{ref ? `Open ${refLabel(ref.book, ref.chapter, ref.verse, ref.endVerse)}` : 'Search the Bible'}</Link>
    </div>
  )

  return (
    <div className="wrap max-w-[56rem] py-12 sm:py-16">
      <h1 className="text-4xl sm:text-5xl">Search</h1>
      <div className="mt-6"><SearchField value={q} onChange={(v) => setParams(v ? { q: v } : {}, { replace: true })} label="Search the whole website" placeholder="Sabbath, choir, John 14, hymn 499" /></div>
      <div className="mt-8 space-y-8">
        {!d && <EmptyState title="Search everything in one place"><p>Results come from hymns, sermons, chorals, events, news, ministries and pages. You can also type a Bible passage or a hymn number.</p></EmptyState>}
        {groups && (
          <>
            <p aria-live="polite" className="text-lg">{total ? `${plural(total, 'result')} for “${d}”` : `No pages or records match “${d}”`}</p>
            {bible}
            {!total && !ref && <p className="text-muted">Try a shorter word or a different spelling.</p>}
            <Group title="Pages" hits={groups.pages} />
            <Group title="Hymns" hits={groups.hymns} all={{ to: `/hymns?q=${e}`, label: 'See all matching hymns' }} />
            <Group title="Sermons" hits={groups.sermons} all={{ to: `/sermons?q=${e}`, label: 'See all matching sermons' }} />
            <Group title="Chorals" hits={groups.chorals} all={{ to: `/chorals?q=${e}`, label: 'See all matching chorals' }} />
            <Group title="Events" hits={groups.events} all={{ to: `/events?q=${e}&view=list`, label: 'See all matching events' }} />
            <Group title="News" hits={groups.news} all={{ to: `/news?q=${e}`, label: 'See all matching news' }} />
            <Group title="Ministries" hits={groups.ministries} limit={12} />
          </>
        )}
      </div>
    </div>
  )
}
