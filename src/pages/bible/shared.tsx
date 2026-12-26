import type { BibleVersion } from '../../types'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { chapterPath, parseReference } from '../../services/bible'
import { SearchField } from '../../components/ui'
import { cx, isApp, normalise } from '../../utils'

/** One box for both jobs: "John 3:16" opens the passage, anything else searches the text. */
/** `version` is set when the page shows a translation asked for in its address, so the results stay in it. */
export function BibleSearchBox({ initial = '', version }: { initial?: string; version?: BibleVersion }) {
  const [q, setQ] = useState(initial)
  const navigate = useNavigate()
  const ref = parseReference(q)
  const go = () => {
    if (ref) navigate(chapterPath(ref.book.slug, ref.chapter, ref.verse, version))
    else if (q.trim()) navigate(`/online-bible/search?q=${encodeURIComponent(q.trim())}${version ? `&version=${version}` : ''}`)
  }
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <SearchField value={q} onChange={setQ} label="Passage or keyword" placeholder="John 3:16 or living water" onSubmit={go} />
      <button type="button" onClick={go} className="btn btn-gold shrink-0">{ref ? 'Open passage' : 'Search the Bible'}</button>
    </div>
  )
}

const tabs = [
  { to: '/online-bible', label: 'Books' },
  { to: '/online-bible/search', label: 'Search' },
  { to: '/online-bible/plans', label: 'Plans' },
  { to: '/online-bible/my-bible', label: 'My Bible' },
]
export function BibleTabs({ current }: { current: string }) {
  return (
    <nav aria-label="Online Bible" className="border-b border-line">
      <ul className="wrap flex gap-1">
        {tabs.map((t) => (
          <li key={t.to}>
            <Link to={t.to} aria-current={current === t.to ? 'page' : undefined} className={cx('flex min-h-12 items-center border-b-4 px-2.5 font-semibold sm:px-4', current === t.to ? 'border-gold-500 text-forest-900' : 'border-transparent text-muted hover:text-forest-900')}>{t.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export const StorageNote = () => (
  <p>{isApp
    ? 'Your bookmarks, favourites, highlights, notes, plans and reading history are kept in this app only. They do not appear on your other devices or on the website, and they are lost if you uninstall the app or clear its data.'
    : 'Your bookmarks, favourites, highlights, notes, plans and reading history are kept in this browser only. They do not appear on your other devices, and they are lost if you clear your browser data.'}</p>
)

/** Marks the words that were searched for. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const phrase = /^["“](.+)["”]$/.exec(query.trim())
  const words = normalise(phrase ? phrase[1] : query).split(' ').filter(Boolean)
  if (!words.length) return <>{text}</>
  const parts = text.split(/([\p{L}’'ʼ]+)/u)
  return <>{parts.map((p, i) => (i % 2 && words.some((w) => normalise(p).startsWith(w)) ? <mark key={i}>{p}</mark> : p))}</>
}

/** Highlight colours. All of them keep dark text easy to read. */
export const highlightClass = { yellow: 'bg-[#ffec99]', green: 'bg-[#c9efc4]', blue: 'bg-[#c5e4fb]', pink: 'bg-[#fcd3e1]' }
