import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CalendarDays, ChevronLeft, ChevronRight, List } from 'lucide-react'
import seo from '../data/seo.json'
import { categories } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { useFilters } from '../hooks/useFilters'
import type { ChurchEvent } from '../types'
import { cx, matches } from '../utils'
import { formatLongDate, formatMonth, toISO } from '../utils/dates'
import { EventRow } from '../components/cards'
import { FilterBar } from '../components/FilterBar'
import { EmptyState, PageHeader, Section } from '../components/ui'

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function Calendar({ events }: { events: ChurchEvent[] }) {
  const now = new Date()
  const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1))
  const [picked, setPicked] = useState<string | null>(null)
  const start = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay())
  const weeks = Math.ceil((month.getDay() + new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) / 7)
  const cells = Array.from({ length: weeks * 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
  const byDate = useMemo(() => {
    const m = new Map<string, ChurchEvent[]>()
    const put = (date: string, e: ChurchEvent) => m.set(date, [...(m.get(date) ?? []), e])
    events.forEach((e) => (e.weekday === undefined ? put(e.date, e) : cells.filter((d) => d.getDay() === e.weekday).forEach((d) => put(toISO(d), { ...e, date: toISO(d) }))))
    return m
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the cells follow the month
  }, [events, month])
  const move = (n: number) => { setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1)); setPicked(null) }
  const inMonth = events.filter((e) => e.weekday === undefined && e.date.startsWith(toISO(month).slice(0, 7)))
  const weekly = events.filter((e) => e.weekday !== undefined).sort((a, b) => ((a.weekday! + 1) % 7) - ((b.weekday! + 1) % 7))
  const shown = picked ? (byDate.get(picked) ?? []) : inMonth
  const today = toISO(now)

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl" aria-live="polite">{formatMonth(month)}</h2>
        <div className="flex items-center gap-1">
          <button type="button" className="btn btn-line btn-small" onClick={() => { setMonth(new Date(now.getFullYear(), now.getMonth(), 1)); setPicked(null) }}>Today</button>
          <button type="button" className="icon-btn" onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft className="size-6" /></button>
          <button type="button" className="icon-btn" onClick={() => move(1)} aria-label="Next month"><ChevronRight className="size-6" /></button>
        </div>
      </div>
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">Church events in {formatMonth(month)}</caption>
        <thead><tr>{days.map((d) => <th key={d} scope="col" className={cx('pb-2 text-base font-semibold', d === 'Saturday' ? 'text-gold-700' : 'text-muted')}><abbr title={d === 'Saturday' ? 'Saturday, the Sabbath' : d} className="no-underline">{d.slice(0, 3)}</abbr></th>)}</tr></thead>
        <tbody>
          {Array.from({ length: weeks }, (_, w) => (
            <tr key={w}>
              {cells.slice(w * 7, w * 7 + 7).map((d) => {
                const iso = toISO(d)
                const list = byDate.get(iso) ?? []
                const outside = d.getMonth() !== month.getMonth()
                return (
                  <td key={iso} className={cx('h-16 border border-line align-top md:h-28', outside ? 'bg-mist text-muted' : d.getDay() === 6 && 'bg-gold-100/60', picked === iso && 'outline-3 -outline-offset-3 outline-forest-700')}>
                    <div className="relative flex h-full flex-col p-1 md:p-2">
                      <span className={cx('inline-flex size-7 items-center justify-center text-base', iso === today && 'rounded-full bg-forest-800 font-bold text-white')}>{d.getDate()}</span>
                      {list.length > 0 && (
                        <>
                          <button type="button" className="absolute inset-0 md:hidden" onClick={() => setPicked(picked === iso ? null : iso)} aria-label={`${formatLongDate(iso)}: ${list.map((e) => e.title).join(', ')}`} aria-pressed={picked === iso}><span className="absolute inset-x-1 bottom-1 h-2 rounded-[2px] bg-gold-500" /></button>
                          <ul className="mt-1 hidden space-y-1 md:block">{list.map((e) => <li key={e.id}><Link to={`/events/${e.slug}`} className="block rounded-[3px] bg-forest-800 px-1.5 py-1 text-sm font-semibold leading-tight text-white hover:bg-forest-700">{e.title}</Link></li>)}</ul>
                        </>
                      )}
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-8">
        <h3 className="text-2xl">{picked ? formatLongDate(picked) : `Events in ${formatMonth(month)}`}</h3>
        {shown.length ? <div className="mt-3 border-b border-line">{shown.map((e) => <EventRow key={e.id} event={e} />)}</div> : <p className="mt-2 text-muted">{picked ? 'Nothing is listed for this day.' : 'No special events are listed for this month yet.'}</p>}
        {!picked && weekly.length > 0 && <><h3 className="mt-12 text-2xl">Every week</h3><div className="mt-3 border-b border-line">{weekly.map((e) => <EventRow key={e.id} event={e} />)}</div></>}
      </div>
    </div>
  )
}

export default function Events() {
  usePageMeta(...(seo['/events'] as [string, string]))
  const all = useCollection('events')
  const f = useFilters()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'list' ? 'list' : 'calendar'
  const setView = (v: string) => setParams((p) => { const n = new URLSearchParams(p); if (v === 'list') n.set('view', v); else n.delete('view'); return n }, { replace: true })
  const today = toISO(new Date())
  const list = useMemo(() => all.filter((e) => (f.category === 'All' || e.category === f.category) && matches(f.query, e.title, e.description, e.category, e.venue)).sort((a, b) => a.date.localeCompare(b.date)), [all, f.query, f.category])
  const upcoming = list.filter((e) => e.date >= today)
  const past = list.filter((e) => e.date < today).reverse()
  const tab = (v: string, label: string, Icon: typeof List) => <button type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cx('btn btn-small', view === v ? 'btn-green' : 'btn-line')}><Icon className="size-5" aria-hidden="true" />{label}</button>

  return (
    <>
      <PageHeader title="Events" intro="What is happening in the life of the church." photo="flagBearer" compact />
      <FilterBar query={f.query} onQuery={f.setQuery} category={f.category} onCategory={f.setCategory} options={categories.events} label="Search events" placeholder="Prayer, music, youth" />
      <Section className="!pt-10">
        <div className="mb-8 flex gap-2" role="group" aria-label="View">{tab('calendar', 'Calendar', CalendarDays)}{tab('list', 'List', List)}</div>
        {!list.length ? <EmptyState title="No event matches your search" onReset={f.reset} /> : view === 'calendar' ? <Calendar events={list} /> : (
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
            <section><h2 className="mb-4 text-3xl">Coming up</h2>{upcoming.length ? <div className="border-b border-line">{upcoming.map((e) => <EventRow key={e.id} event={e} />)}</div> : <p className="text-muted">Nothing is listed yet.</p>}</section>
            <section><h2 className="mb-4 text-3xl">Past events</h2>{past.length ? <div className="border-b border-line">{past.map((e) => <EventRow key={e.id} event={e} />)}</div> : <p className="text-muted">No past events match.</p>}</section>
          </div>
        )}
      </Section>
    </>
  )
}
