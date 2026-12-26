import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import seo from '../../data/seo.json'
import { usePageMeta } from '../../hooks'
import { useBibleData } from '../../hooks/useBibleData'
import { bookBySlug, books, chapterPath, refLabel, versions } from '../../services/bible'
import { cx } from '../../utils'
import { Notice } from '../../components/ui'
import { BibleTabs, highlightClass, StorageNote } from './shared'

const label = (slug: string, chapter: number, verse?: number) => refLabel(bookBySlug(slug)!, chapter, verse)

function List({ title, empty, children, count, action }: { title: string; empty: string; children: ReactNode; count: number; action?: ReactNode }) {
  return (
    <section>
      <div className="flex min-h-11 items-center justify-between gap-4"><h2 className="text-2xl">{title}</h2>{action}</div>
      {count ? <ul className="mt-2 border-t border-line">{children}</ul> : <p className="mt-2 border-t border-line pt-4 text-muted">{empty}</p>}
    </section>
  )
}
const Remove = ({ onClick, what }: { onClick: () => void; what: string }) => (
  <button type="button" className="icon-btn" onClick={onClick} aria-label={`Remove ${what}`}><Trash2 className="size-5" /></button>
)

export default function MyBible() {
  usePageMeta(...(seo['/online-bible/my-bible'] as [string, string]))
  const d = useBibleData()
  const total = books.reduce((n, b) => n + b.chapters, 0)
  const done = Object.values(d.read).reduce((n, l) => n + l.length, 0)
  const percent = (done / total) * 100

  return (
    <>
      <BibleTabs current="/online-bible/my-bible" />
      <div className="wrap py-10 sm:py-14">
        <h1 className="text-4xl sm:text-5xl">My Bible</h1>
        <Notice className="mt-6 max-w-3xl"><StorageNote /></Notice>
        <section className="mt-10 max-w-3xl">
          <h2 className="text-2xl">Reading progress</h2>
          <p className="mt-2">{done.toLocaleString('en-GB')} of {total.toLocaleString('en-GB')} chapters read ({percent < 1 && done ? 'less than 1' : Math.round(percent)}%)</p>
          <progress className="mt-2 h-3 w-full accent-forest-700" max={total} value={done} aria-label="Chapters read" />
          {!done && <p className="mt-1 text-muted">Select “Mark chapter as read” at the end of any chapter to begin.</p>}
        </section>
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <List title="Favourite verses" count={d.favourites.length} empty="Tap a verse while reading, then select Favourite.">
            {d.favourites.map((f) => (
              <li key={`${f.slug}${f.chapter}:${f.verse}`} className="flex gap-3 border-b border-line py-4">
                <div className="flex-1"><Link className="link" to={chapterPath(f.slug, f.chapter, f.verse, f.version)}>{refLabel(bookBySlug(f.slug)!, f.chapter, f.verse, undefined, f.version)}</Link> <span className="text-muted">({versions[f.version].short})</span><p lang={versions[f.version].lang} className="scripture mt-1">{f.text}</p></div>
                <Remove what={label(f.slug, f.chapter, f.verse)} onClick={() => d.toggleFavourite(f)} />
              </li>
            ))}
          </List>
          <List title="Highlights" count={d.highlights.length} empty="Tap a verse while reading, then choose a colour.">
            {d.highlights.slice(0, 60).map((h) => (
              <li key={`${h.slug}${h.chapter}:${h.verse}`} className="flex items-center gap-3 border-b border-line py-2">
                <span className={cx('size-6 shrink-0 rounded-full border border-forest-200', highlightClass[h.colour])} role="img" aria-label={`${h.colour} highlight`} />
                <Link className="link flex min-h-11 flex-1 items-center" to={chapterPath(h.slug, h.chapter, h.verse)}>{label(h.slug, h.chapter, h.verse)}</Link>
                <Remove what={`highlight on ${label(h.slug, h.chapter, h.verse)}`} onClick={() => d.highlight(h.slug, h.chapter, [h.verse], null)} />
              </li>
            ))}
          </List>
          <List title="Notes" count={d.notes.length} empty="Tap a verse while reading, then select Add note.">
            {d.notes.map((n) => (
              <li key={`${n.slug}${n.chapter}:${n.verse}`} className="flex gap-3 border-b border-line py-4">
                <div className="min-w-0 flex-1"><Link className="link" to={chapterPath(n.slug, n.chapter, n.verse)}>{label(n.slug, n.chapter, n.verse)}</Link><p className="mt-1 whitespace-pre-wrap break-words">{n.note}</p></div>
                <Remove what={`note on ${label(n.slug, n.chapter, n.verse)}`} onClick={() => d.saveNote({ ...n, note: '' })} />
              </li>
            ))}
          </List>
          <List title="Bookmarks" count={d.bookmarks.length} empty="Use the bookmark button beside a chapter title.">
            {d.bookmarks.map((b) => (
              <li key={`${b.slug}${b.chapter}`} className="flex items-center gap-3 border-b border-line py-2">
                <Link className="link flex min-h-11 flex-1 items-center" to={chapterPath(b.slug, b.chapter)}>{label(b.slug, b.chapter)}</Link>
                <Remove what={`bookmark ${label(b.slug, b.chapter)}`} onClick={() => d.toggleBookmark(b.slug, b.chapter)} />
              </li>
            ))}
          </List>
          <List title="Recently read" count={d.history.length} empty="Chapters you open will be listed here." action={d.history.length > 0 && <button type="button" className="btn btn-line btn-small" onClick={d.clearHistory}>Clear history</button>}>
            {d.history.slice(0, 12).map((h) => (
              <li key={`${h.slug}${h.chapter}`} className="flex min-h-12 items-center justify-between gap-4 border-b border-line">
                <Link className="link flex min-h-11 items-center" to={chapterPath(h.slug, h.chapter)}>{label(h.slug, h.chapter)}</Link>
                <span className="text-muted">{new Date(h.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
              </li>
            ))}
          </List>
        </div>
      </div>
    </>
  )
}
