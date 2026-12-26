import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AArrowDown, AArrowUp, Bookmark, Check, ChevronLeft, ChevronRight, Heart, NotebookPen, X } from 'lucide-react'
import type { BibleBookText, BibleVersion } from '../../types'
import { bookBySlug, books, chapterPath, isVersion, linkedVersions, linkedVersionUrl, loadBook, refLabel, versionOptions, versions } from '../../services/bible'
import { useBibleData } from '../../hooks/useBibleData'
import { usePageMeta } from '../../hooks'
import { cx, pageUrl } from '../../utils'
import { CopyButton, EmptyState, SelectField, ShareButton } from '../../components/ui'
import { BibleSearchBox, BibleTabs, StorageNote } from './shared'

const sizes = ['text-lg', 'text-xl', 'text-2xl', 'text-3xl']

/** 1, 2, 3, 7 becomes "1-3, 7". */
function verseRanges(list: number[]) {
  const s = [...list].sort((a, b) => a - b)
  const out: string[] = []
  for (let i = 0; i < s.length; i++) {
    let j = i
    while (s[j + 1] === s[j] + 1) j++
    out.push(j > i ? `${s[i]}-${s[j]}` : `${s[i]}`)
    i = j
  }
  return out.join(', ')
}

export default function BibleReader() {
  const params = useParams()
  const [query, setQuery] = useSearchParams()
  const navigate = useNavigate()
  const data = useBibleData()
  const book = bookBySlug(params.book)
  const chapter = Number(params.chapter ?? 1)
  const valid = !!book && Number.isInteger(chapter) && chapter >= 1 && chapter <= book.chapters

  const asked = query.get('version')
  const version: BibleVersion = isVersion(asked) ? asked : isVersion(data.version) ? data.version : 'kjv'
  const focusVerse = Number(query.get('verse')) || undefined

  const [text, setText] = useState<BibleBookText | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState<number[]>([])
  const [noteOpen, setNoteOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const noteRef = useRef<HTMLTextAreaElement>(null)

  usePageMeta(book && valid ? `${refLabel(book, chapter, undefined, undefined, version)} (${versions[version].short})` : 'Passage not found', book && valid ? `Read ${refLabel(book, chapter)} in the ${versions[version].name}.` : undefined)

  const slug = book?.slug
  useEffect(() => {
    if (!slug || !valid) return
    let live = true
    setError(false)
    setText(null)
    loadBook(version, slug).then((t) => live && setText(t)).catch(() => live && setError(true))
    return () => { live = false }
  }, [slug, valid, version, attempt])

  const { visit } = data
  useEffect(() => {
    setSelected(focusVerse ? [focusVerse] : [])
    setNoteOpen(false)
    if (slug && valid) visit(slug, chapter)
  }, [slug, chapter, valid, focusVerse, visit])

  useEffect(() => {
    if (text && focusVerse) document.getElementById(`verse-${focusVerse}`)?.scrollIntoView({ block: 'center' })
  }, [text, focusVerse, chapter])

  const verses = text?.chapters[chapter - 1]
  const favSet = useMemo(() => new Set(data.favourites.filter((f) => f.slug === slug && f.chapter === chapter).map((f) => f.verse)), [data.favourites, slug, chapter])
  const noteMap = useMemo(() => new Map(data.notes.filter((n) => n.slug === slug && n.chapter === chapter).map((n) => [n.verse, n.note])), [data.notes, slug, chapter])

  if (!book || !valid) {
    return (
      <>
        <BibleTabs current="/online-bible" />
        <div className="wrap py-16">
          <EmptyState title="That passage was not found">
            <p>{book ? `${book.name} has ${book.chapters} ${book.chapters === 1 ? 'chapter' : 'chapters'}.` : 'Check the spelling of the book, or choose one from the list.'}</p>
            <Link to={book ? chapterPath(book.slug, 1) : '/online-bible'} className="btn btn-green mt-5">{book ? `Open ${refLabel(book, 1)}` : 'See all books'}</Link>
          </EmptyState>
        </div>
      </>
    )
  }

  const info = versions[version]
  const name = (b: typeof book, c: number) => refLabel(b, c, undefined, undefined, version)
  const i = books.indexOf(book)
  const previous = chapter > 1 ? { b: book, c: chapter - 1 } : i > 0 ? { b: books[i - 1], c: books[i - 1].chapters } : null
  const next = chapter < book.chapters ? { b: book, c: chapter + 1 } : i < books.length - 1 ? { b: books[i + 1], c: 1 } : null
  const keep = asked ? version : undefined
  const bookmarked = data.bookmarks.some((b) => b.slug === book.slug && b.chapter === chapter)
  const isRead = data.read[book.slug]?.includes(chapter)

  const chosen = [...selected].sort((a, b) => a - b)
  const chosenRef = `${name(book, chapter)}:${verseRanges(chosen)}`
  const chosenText = verses ? `${chosen.map((v) => verses[v - 1]).filter(Boolean).join(' ')}\n${chosenRef} (${versions[version].short})` : ''
  const allFavourite = chosen.length > 0 && chosen.every((v) => favSet.has(v))
  const toggle = (v: number) => { setNoteOpen(false); setSelected((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v])) }

  const changeVersion = (v: string) => {
    data.setVersion(v as BibleVersion)
    const q = new URLSearchParams(query)
    q.delete('version')
    setQuery(q, { replace: true })
  }

  const pager = (
    <nav aria-label="Chapters" className="flex items-stretch justify-between gap-3">
      {previous ? <Link className="btn btn-line" to={chapterPath(previous.b.slug, previous.c, undefined, keep)} aria-label={`Previous chapter: ${refLabel(previous.b, previous.c)}`}><ChevronLeft className="size-5" aria-hidden="true" />{name(previous.b, previous.c)}</Link> : <span />}
      {next ? <Link className="btn btn-line" to={chapterPath(next.b.slug, next.c, undefined, keep)} aria-label={`Next chapter: ${refLabel(next.b, next.c)}`}>{name(next.b, next.c)}<ChevronRight className="size-5" aria-hidden="true" /></Link> : <span />}
    </nav>
  )

  return (
    <>
      <BibleTabs current="/online-bible" />
      <div className="border-b border-line bg-mist py-5">
        <div className="wrap grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-[1.4fr_0.7fr_1.500fr_2.600fr] lg:items-end">
          <SelectField label="Book" value={book.slug} onChange={(s) => navigate(chapterPath(s, 1, undefined, keep))} options={books.map((b) => ({ value: b.slug, label: info.lang === 'tw' && b.twi !== b.name ? `${b.twi} (${b.name})` : b.name }))} />
          <SelectField label="Chapter" value={String(chapter)} onChange={(c) => navigate(chapterPath(book.slug, Number(c), undefined, keep))} options={Array.from({ length: book.chapters }, (_, k) => String(k + 1))} />
          <SelectField className="col-span-2 lg:col-span-1" label="Translation" value={version} onChange={changeVersion} options={versionOptions} />
          <div className="col-span-2 lg:col-span-1"><BibleSearchBox key={`${slug}${chapter}`} version={keep} /></div>
        </div>
      </div>

      <article className="wrap max-w-[52rem] py-10 pb-48 sm:py-14 sm:pb-48">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 lang={info.lang} className="text-4xl sm:text-5xl">{name(book, chapter)}</h1>
          <div className="flex items-center" role="group" aria-label="Reading options">
            <button type="button" className="icon-btn disabled:opacity-40" onClick={() => data.setSize((s) => Math.max(0, s - 1))} disabled={data.size === 0} aria-label="Smaller text"><AArrowDown className="size-6" /></button>
            <button type="button" className="icon-btn disabled:opacity-40" onClick={() => data.setSize((s) => Math.min(sizes.length - 1, s + 1))} disabled={data.size === sizes.length - 1} aria-label="Larger text"><AArrowUp className="size-6" /></button>
            <button type="button" className="icon-btn" aria-pressed={bookmarked} onClick={() => data.toggleBookmark(book.slug, chapter)} aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this chapter'}><Bookmark className={cx('size-6', bookmarked && 'fill-gold-500 text-gold-700')} /></button>
          </div>
        </div>
        <p className="mt-1 text-muted">{info.lang === 'tw' && `${refLabel(book, chapter)}, `}{info.name}</p>
        {text?.titles?.[chapter] && <p className="mt-5 font-serif text-lg italic text-muted">{text.titles[chapter]}</p>}

        {error ? (
          <div className="mt-8">
            <EmptyState title="This chapter could not be loaded" onReset={() => setAttempt((a) => a + 1)} resetLabel="Try again"><p>Check your internet connection. Chapters you opened earlier may still work.</p></EmptyState>
          </div>
        ) : !verses ? (
          <div className="mt-8 space-y-4" role="status" aria-label="Loading chapter">
            {Array.from({ length: 9 }, (_, k) => <div key={k} className="h-5 rounded bg-forest-100" style={{ width: `${96 - ((k * 17) % 30)}%` }} />)}
          </div>
        ) : (
          <>
            <p className="mt-5 text-muted">Tap a verse to copy, share, save or add a note.</p>
            <ol lang={info.lang} className={cx('scripture mt-4', sizes[data.size] ?? sizes[1])}>
              {verses.map((v, k) => {
                const n = k + 1
                const on = selected.includes(n)
                return (
                  <li key={n} id={`verse-${n}`} className={cx('-mx-2 grid grid-cols-[1.75em_1fr] rounded-[4px] px-2 py-1 sm:grid-cols-[2em_1fr]', on && 'bg-gold-100')}>
                    <button type="button" aria-pressed={on} aria-label={`Select verse ${n}`} onClick={() => toggle(n)} className="self-start text-left font-sans text-[0.75em] font-bold leading-[2.35] text-forest-600">{n}</button>
                    <div>
                    {v ? <span className="cursor-pointer" onClick={() => !window.getSelection()?.toString() && toggle(n)}>{v}</span> : <span lang="en" className="font-sans text-base italic text-muted">{info.gap}</span>}
                    {favSet.has(n) && <Heart className="ml-2 inline size-4 fill-gold-500 text-gold-700" aria-label="Favourite" />}
                    {noteMap.has(n) && <span className="mt-1 block rounded-[4px] border-l-4 border-gold-500 bg-mist px-3 py-1.5 font-sans text-base leading-normal"><span className="font-semibold">Your note:</span> {noteMap.get(n)}</span>}
                    </div>
                  </li>
                )
              })}
            </ol>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <button type="button" onClick={() => data.toggleRead(book.slug, chapter)} aria-pressed={isRead} className={cx('btn', isRead ? 'btn-green' : 'btn-line')}><Check className="size-5" aria-hidden="true" />{isRead ? 'Chapter read' : 'Mark chapter as read'}</button>
              <ShareButton label="Share chapter" title={name(book, chapter)} text={`${name(book, chapter)} (${info.short})`} url={pageUrl(chapterPath(book.slug, chapter, undefined, version))} />
            </div>
            <div className="mt-8">{pager}</div>
            {info.credit && <p className="mt-10 text-base text-muted">{info.credit.text} <a className="link" href={info.credit.url} target="_blank" rel="noreferrer">{info.credit.licence}</a></p>}
            <section aria-labelledby="elsewhere" className="mt-10 rounded-[6px] bg-forest-50 p-5">
              <h2 id="elsewhere" className="text-xl">Read {refLabel(book, chapter)} in another version</h2>
              <p className="mt-1 text-base text-muted">These versions belong to their publishers, so they open on Bible Gateway.</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {linkedVersions.map((v) => <li key={v}><a className="btn btn-line btn-small bg-white" href={linkedVersionUrl(book, chapter, v)} target="_blank" rel="noreferrer" aria-label={`${refLabel(book, chapter)}, ${v}, on Bible Gateway`}>{v}</a></li>)}
              </ul>
            </section>
            <div className="mt-10 text-base text-muted"><StorageNote /></div>
          </>
        )}
      </article>

      {chosen.length > 0 && verses && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-gold-500 bg-white shadow-[0_-6px_24px_rgb(10_42_28/0.18)]" role="region" aria-label="Selected verses">
          <div className="wrap max-w-[52rem] py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-serif text-xl font-bold text-forest-900" aria-live="polite">{chosenRef}</p>
              <button type="button" className="icon-btn" onClick={() => setSelected([])} aria-label="Clear selection"><X className="size-5" /></button>
            </div>
            {noteOpen ? (
              <form onSubmit={(e) => { e.preventDefault(); data.saveNote({ slug: book.slug, chapter, verse: chosen[0], note: draft }); setNoteOpen(false); setSelected([]) }}>
                <label htmlFor="note" className="font-semibold">Note on verse {chosen[0]}</label>
                <textarea id="note" ref={noteRef} rows={3} className="field mt-1" value={draft} onChange={(e) => setDraft(e.target.value)} />
                <div className="mt-2 flex gap-2">
                  <button className="btn btn-green btn-small">Save note</button>
                  <button type="button" className="btn btn-line btn-small" onClick={() => setNoteOpen(false)}>Cancel</button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap gap-2">
                <CopyButton text={chosenText} />
                <ShareButton title={chosenRef} text={chosenText} url={pageUrl(chapterPath(book.slug, chapter, chosen[0], version))} />
                <button type="button" className="btn btn-line btn-small" aria-pressed={allFavourite} onClick={() => chosen.filter((v) => allFavourite || !favSet.has(v)).forEach((v) => data.toggleFavourite({ slug: book.slug, chapter, verse: v, text: verses[v - 1], version }))}>
                  <Heart className={cx('size-4', allFavourite && 'fill-gold-500')} aria-hidden="true" />{allFavourite ? 'Remove favourite' : 'Favourite'}
                </button>
                <button type="button" className="btn btn-line btn-small" onClick={() => { setDraft(noteMap.get(chosen[0]) ?? ''); setNoteOpen(true); setTimeout(() => noteRef.current?.focus(), 0) }}>
                  <NotebookPen className="size-4" aria-hidden="true" />{noteMap.has(chosen[0]) ? 'Edit note' : 'Add note'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
