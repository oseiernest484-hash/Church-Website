import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Menu, RotateCcw, X } from 'lucide-react'
import { dailyVerses, site } from '../../data'
import { useAllRecords, useCollection, usePageMeta } from '../../hooks'
import { repository } from '../../services/repository'
import { books, chapterPath, versions } from '../../services/bible'
import { hymns } from '../../services/hymns'
import type { CollectionName } from '../../types'
import { cx, matches, plural } from '../../utils'
import { formatDate, toISO } from '../../utils/dates'
import { Mark } from '../../components/Logo'
import { Notice, ResultCount, SampleTag, SearchField, SelectField } from '../../components/ui'
import { CollectionManager } from './CollectionManager'
import { SiteForm } from './SiteForm'
import { collections, roles, sections } from './config'

function Overview() {
  const today = toISO(new Date())
  const sermons = useCollection('sermons'), chorals = useCollection('chorals'), events = useCollection('events'), news = useCollection('news'), gallery = useCollection('gallery')
  const upcoming = events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))
  const all = { ministries: useAllRecords('ministries'), sermons: useAllRecords('sermons'), chorals: useAllRecords('chorals'), events: useAllRecords('events'), news: useAllRecords('news'), gallery: useAllRecords('gallery') }
  const drafts = (Object.keys(all) as CollectionName[]).flatMap((k) => all[k].filter((r) => r.status === 'draft').map((r) => ({ section: k, r })))
  const stats = [
    ['Published sermons', sermons.length, 'sermons'], ['Hymns in the index', hymns.length, 'hymns'], ['Choral recordings', chorals.length, 'chorals'],
    ['Upcoming events', upcoming.length, 'events'], ['Published announcements', news.length, 'news'], ['Gallery images', gallery.length, 'gallery'],
  ] as const
  const missing = [...Object.entries(site.contact).filter(([, v]) => !v).map(([k]) => k), ...site.services.filter((s) => !s.time).map((s) => s.name), ...site.leadership.filter((l) => !l.name).map((l) => l.role)].length
  return (
    <div>
      <h1 className="text-4xl">Dashboard overview</h1>
      <p className="mt-2 text-lg text-muted">Demonstration statistics. They count the sample records in this website, not real church activity.</p>
      <dl className="mt-7 grid gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(([label, n, to]) => (
          <div key={label} className="relative flex flex-col-reverse bg-white p-5 hover:bg-forest-50">
            <dt><Link className="after:absolute after:inset-0 hover:underline" to={`/admin/${to}`}>{label}</Link></dt>
            <dd className="font-serif text-4xl font-bold text-forest-800">{n}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 grid gap-10 xl:grid-cols-2">
        <section>
          <h2 className="text-2xl">Next events</h2>
          <ul className="mt-3 border-t border-line">{upcoming.slice(0, 4).map((e) => <li key={e.id} className="flex flex-wrap justify-between gap-x-4 border-b border-line py-3"><span>{e.title}</span><span className="text-muted">{formatDate(e.date)}</span></li>)}</ul>
          <h2 className="mt-8 text-2xl">Drafts</h2>
          {drafts.length ? <ul className="mt-3 border-t border-line">{drafts.map(({ section, r }) => <li key={r.id} className="flex flex-wrap justify-between gap-x-4 border-b border-line py-3"><Link className="link" to={`/admin/${section}`}>{String((r as unknown as Record<string, unknown>)[collections[section].titleField])}</Link><span className="text-muted">{collections[section].title}</span></li>)}</ul> : <p className="mt-2 text-muted">There are no drafts. Add a record in any section to create one.</p>}
        </section>
        <section>
          <h2 className="text-2xl">Before the website is announced</h2>
          <ul className="mt-3 space-y-3 border-t border-line pt-4">
            <li><strong>{missing}</strong> church details are still to be confirmed, including contact details, service times and officers. <Link className="link" to="/admin/church-information">Church Information</Link></li>
            <li>Replace the sample sermons, events, news and recordings with approved ones.</li>
            <li>Replace the demonstration photographs with official ones.</li>
            <li>Turn off the preview banner. <Link className="link" to="/admin/settings">Website Settings</Link></li>
          </ul>
        </section>
      </div>
    </div>
  )
}

function HymnAdmin() {
  const [q, setQ] = useState('')
  const [show, setShow] = useState('all')
  const list = hymns.filter((h) => (show === 'all' || (show === 'words' ? h.detail : show === 'audio' ? h.detail?.audio : !h.detail)) && (/^\d+$/.test(q.trim()) ? String(h.number).startsWith(q.trim()) : matches(q, h.title, h.section)))
  return (
    <div>
      <h1 className="text-4xl">SDA Hymns</h1>
      <Notice className="mt-5 max-w-3xl">Add words or recordings only when they are in the public domain, or when the copyright owner has given written permission. Details are kept in <strong>src/data/hymnDetails.json</strong>.</Notice>
      <div className="mt-6 grid gap-4 sm:grid-cols-[2fr_1fr]"><SearchField value={q} onChange={setQ} label="Search hymns" /><SelectField label="Show" value={show} onChange={setShow} options={[{ value: 'all', label: 'All hymns' }, { value: 'words', label: 'With words' }, { value: 'audio', label: 'With audio' }, { value: 'missing', label: 'Title only' }]} /></div>
      <div className="mt-5"><ResultCount>{plural(list.length, 'hymn')}{list.length > 50 && ', showing the first 50'}</ResultCount></div>
      <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[40rem] text-left">
        <thead className="border-b-2 border-forest-800"><tr>{['Number', 'Title', 'Section', 'Words', 'Audio'].map((h) => <th key={h} scope="col" className="py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{list.slice(0, 50).map((h) => <tr key={h.number} className="border-b border-line"><td className="py-2.5 pr-4 tabular-nums">{h.number}</td><td className="pr-4"><Link className="link" to={`/hymns/${h.number}`}>{h.title}</Link></td><td className="pr-4 text-muted">{h.section}</td><td className="pr-4">{h.detail ? 'Public domain' : 'Not shown'}</td><td>{h.detail?.audio ? 'Demonstration' : 'None'}</td></tr>)}</tbody>
      </table></div>
    </div>
  )
}

function BibleAdmin() {
  return (
    <div className="max-w-4xl">
      <h1 className="text-4xl">Bible Resources</h1>
      <h2 className="mt-8 text-2xl">Translations</h2>
      <ul className="mt-3 border-t border-line">{Object.entries(versions).map(([k, v]) => <li key={k} className="border-b border-line py-3"><strong>{v.label}</strong>, {books.length} books, complete. <span className="text-muted">{v.note}</span></li>)}</ul>
      <h2 className="mt-10 text-2xl">Daily verses</h2>
      <p className="mt-2 text-muted">The home page moves through these {dailyVerses.length} verses in order, one each day. The list is kept in <strong>src/data/dailyVerses.json</strong>.</p>
      <ul className="mt-4 grid gap-x-8 border-t border-line sm:grid-cols-2">{dailyVerses.map((v) => <li key={v.reference} className="border-b border-line py-2.5"><Link className="link" to={chapterPath(v.book, v.chapter, v.verse)}>{v.reference}</Link></li>)}</ul>
    </div>
  )
}

function PrayerAdmin() {
  const [rows, setRows] = useState([
    { id: 1, text: 'Sample request A. This is invented text, not a real person’s prayer.', state: 'New' },
    { id: 2, text: 'Sample request B. This is invented text, not a real person’s prayer.', state: 'Being prayed for' },
    { id: 3, text: 'Sample request C. This is invented text, not a real person’s prayer.', state: 'Closed' },
  ])
  return (
    <div className="max-w-4xl">
      <h1 className="text-4xl">Prayer Requests</h1>
      <Notice className="mt-5" title="No real requests are held here">
        <p>The website cannot receive prayer requests. Never add a real one to this repository, because its files can be read by anyone.</p>
        <p>A real version needs a private database, individual sign-in, access limited to the prayer team, and a rule for deleting old requests.</p>
      </Notice>
      <ul className="mt-6 border-t border-line">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-end justify-between gap-4 border-b border-line py-4">
            <div className="flex-1 basis-64"><SampleTag /><p className="mt-1">{r.text}</p></div>
            <SelectField className="w-56" label="Status" value={r.state} onChange={(v) => setRows((p) => p.map((x) => (x.id === r.id ? { ...x, state: v } : x)))} options={['New', 'Being prayed for', 'Closed']} />
          </li>
        ))}
      </ul>
    </div>
  )
}

const serviceFields = (key: 'day' | 'time') => site.services.map((s, i) => ({ path: `services.${i}.${key}`, label: `${s.name}: ${key}` }))

function Page({ title, children }: { title: string; children: ReactNode }) {
  usePageMeta(`${title} (dashboard demo)`)
  return <>{children}</>
}

export default function Admin() {
  const [role, setRole] = useState('Super Administrator')
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  const allowed = roles[role]
  const visible = sections.filter((s) => allowed === 'all' || allowed.includes(s.id))
  const id = pathname.replace(/^\/admin\/?/, '').replace(/\/$/, '')
  const section = sections.find((s) => s.id === id)
  const outside = section && !visible.includes(section)

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[18rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-white focus:px-4 focus:py-3 focus:font-semibold">Skip to content</a>
      <aside aria-label="Dashboard menu" className="on-dark bg-forest-900 text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <div className="flex items-center justify-between gap-3 p-4 lg:p-6">
          <Link to="/admin" className="flex items-center gap-3"><Mark light /><span><span className="block font-serif text-xl font-bold leading-tight">Santasi SDA Church</span><span className="text-forest-200">Dashboard demo</span></span></Link>
          <button type="button" className="inline-flex size-11 items-center justify-center lg:hidden" aria-expanded={open} aria-controls="admin-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>{open ? <X className="size-7" /> : <Menu className="size-7" />}</button>
        </div>
        <div id="admin-menu" className={cx('px-4 pb-8 lg:block lg:px-6', !open && 'hidden')}>
          <div className="text-white [&_select]:text-charcoal"><SelectField label="View the menu as" value={role} onChange={setRole} options={Object.keys(roles)} /></div>
          <nav aria-label="Dashboard" className="mt-5"><ul>
            {visible.map((s) => <li key={s.id}><NavLink end to={`/admin${s.id && `/${s.id}`}`} className={({ isActive }) => cx('flex min-h-11 items-center rounded-[4px] px-3 py-1.5 leading-tight', isActive ? 'bg-forest-700 font-semibold text-white' : 'text-forest-100 hover:bg-forest-800')}>{s.label}</NavLink></li>)}
          </ul></nav>
          <Link to="/" className="btn btn-line-light mt-6 w-full">Back to the website</Link>
        </div>
      </aside>
      <div className="min-w-0">
        <section aria-label="About this demonstration" className="border-b-4 border-gold-500 bg-gold-100 px-4 py-3 sm:px-8">
          <p className="max-w-4xl"><strong>This is a demonstration, not a secure system.</strong> There is no sign-in, anyone can open this page, and the roles only change the menu. Changes disappear when you reload. Real accounts, saved changes and uploads need a secure backend.</p>
          <button type="button" className="link mt-1 inline-flex min-h-11 items-center gap-2" onClick={() => repository.reset()}><RotateCcw className="size-4" aria-hidden="true" />Reset the sample data</button>
        </section>
        <main id="main" tabIndex={-1} className="px-4 py-8 outline-none sm:px-8 sm:py-10">
          {outside && <Notice className="mb-6">In a real system, a {role} would not have access to {section.label}.</Notice>}
          <Page title={section?.label ?? 'Dashboard'}>
            <Routes>
              <Route index element={<Overview />} />
              {(Object.keys(collections) as CollectionName[]).map((n) => <Route key={n} path={n} element={<CollectionManager key={n} name={n} />} />)}
              <Route path="hymns" element={<HymnAdmin />} />
              <Route path="bible-resources" element={<BibleAdmin />} />
              <Route path="prayer-requests" element={<PrayerAdmin />} />
              <Route path="church-information" element={<SiteForm key="church" title="Church Information" intro="Who we are, who leads us and when we meet. Leave a box empty until the church has confirmed the fact." groups={[
                { title: 'Identity', fields: [{ path: 'name', label: 'Full name' }, { path: 'slogan', label: 'Slogan' }, { path: 'description', label: 'Short description', long: true }] },
                { title: 'Pastor', fields: [{ path: 'pastor.name', label: 'Name' }, { path: 'pastor.title', label: 'Title' }, { path: 'pastor.message', label: 'Welcome message', long: true }] },
                { title: 'About us', fields: [{ path: 'history', label: 'History of the congregation', long: true }, { path: 'mission', label: 'Mission', long: true }, { path: 'vision', label: 'Vision', long: true }] },
                { title: 'Service days and times', fields: site.services.flatMap((_, i) => [serviceFields('day')[i], serviceFields('time')[i]]) },
                { title: 'Church officers', fields: site.leadership.map((l, i) => ({ path: `leadership.${i}.name`, label: l.role })) },
                { title: 'Choir', fields: [{ path: 'choir.name', label: 'Choir name' }, { path: 'choir.leader', label: 'Leader' }, { path: 'choir.rehearsalDay', label: 'Rehearsal day' }, { path: 'choir.rehearsalTime', label: 'Rehearsal time' }] },
              ]} />} />
              <Route path="visitor-information" element={<SiteForm key="visitor" title="Visitor Information" intro="What a first-time visitor needs in order to find the church." groups={[
                { title: 'Finding the church', fields: [{ path: 'contact.address', label: 'Church address' }, { path: 'contact.digitalAddress', label: 'Ghana Post GPS address' }, { path: 'contact.mapUrl', label: 'Google Maps link' }] },
                { title: 'Service times', fields: serviceFields('time') },
              ]} />} />
              <Route path="contact-information" element={<SiteForm key="contact" title="Contact Information" intro="When an email address or WhatsApp number is added, the website forms offer it to visitors." groups={[
                { title: 'Contact points', fields: [{ path: 'contact.phone', label: 'Telephone' }, { path: 'contact.whatsapp', label: 'WhatsApp number, with country code' }, { path: 'contact.email', label: 'Email' }, { path: 'contact.prayerEmail', label: 'Prayer team email' }, { path: 'contact.officeHours', label: 'Office hours' }] },
                { title: 'Social media links', fields: Object.keys(site.social).map((k) => ({ path: `social.${k}`, label: k })) },
              ]} />} />
              <Route path="settings" element={<SiteForm key="settings" title="Website Settings" intro="Settings that affect the whole website." groups={[
                { title: 'Preview', fields: [{ path: 'isPreview', label: 'Show the preview banner at the top of every page', toggle: true }] },
                { title: 'Names', fields: [{ path: 'shortName', label: 'Website name' }, { path: 'locality', label: 'Area shown to visitors' }] },
              ]} />} />
              <Route path="*" element={<div><h1 className="text-4xl">That section does not exist</h1><Link className="btn btn-green mt-5" to="/admin">Open the overview</Link></div>} />
            </Routes>
          </Page>
        </main>
      </div>
    </div>
  )
}
