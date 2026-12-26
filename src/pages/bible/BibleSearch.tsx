import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import seo from '../../data/seo.json'
import type { BibleVersion } from '../../types'
import { usePageMeta } from '../../hooks'
import { useBibleData } from '../../hooks/useBibleData'
import { bookBySlug, books, chapterPath, isVersion, parseReference, refLabel, searchBible, versionOptions, versions, type VerseHit } from '../../services/bible'
import { isApp, plural } from '../../utils'
import { EmptyState, SelectField } from '../../components/ui'
import { BibleSearchBox, BibleTabs, Highlight } from './shared'

export default function BibleSearch() {
  usePageMeta(...(seo['/online-bible/search'] as [string, string]))
  const { version: saved, setVersion } = useBibleData()
  const [params, setParams] = useSearchParams()
  const asked = params.get('version')
  const version: BibleVersion = isVersion(asked) ? asked : isVersion(saved) ? saved : 'kjv'
  const change = (key: string, value?: string) => {
    const p = new URLSearchParams(params)
    if (value) p.set(key, value)
    else p.delete(key)
    setParams(p)
  }
  const q = params.get('q') ?? ''
  const scope = params.get('in') ?? 'all'
  const [state, setState] = useState<{ hits: VerseHit[]; total: number } | null>(null)
  const [progress, setProgress] = useState<[number, number] | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const reference = parseReference(q)

  useEffect(() => {
    setState(null)
    setError(false)
    if (!q.trim()) return
    const c = new AbortController()
    setProgress([0, 66])
    searchBible(q, version, scope, (d, t) => !c.signal.aborted && setProgress([d, t]), c.signal)
      .then((r) => { if (!c.signal.aborted) { setState(r); setProgress(null) } })
      .catch((e) => { if (e.name !== 'AbortError' && !c.signal.aborted) { setError(true); setProgress(null) } })
    return () => c.abort()
  }, [q, version, scope, attempt])

  const scopes = [
    { value: 'all', label: 'Whole Bible' }, { value: 'old', label: 'Old Testament' }, { value: 'new', label: 'New Testament' },
    ...books.map((b) => ({ value: b.slug, label: b.name })),
  ]

  return (
    <>
      <BibleTabs current="/online-bible/search" />
      <div className="border-b border-line bg-mist py-8">
        <div className="wrap max-w-[60rem]">
          <h1 className="mb-6 text-4xl">Search the Bible</h1>
          <BibleSearchBox key={q} initial={q} version={asked ? version : undefined} />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <SelectField label="Search in" value={scope} onChange={(v) => change('in', v === 'all' ? undefined : v)} options={scopes} />
            <SelectField label="Translation" value={version} onChange={(v) => { setVersion(v as BibleVersion); change('version') }} options={versionOptions} />
          </div>
          <p className="mt-3 text-muted">Put a phrase in quotation marks to find it word for word, such as “be still”.</p>
        </div>
      </div>
      <div className="wrap max-w-[60rem] py-10">
        {reference && (
          <p className="mb-6 rounded-[6px] bg-forest-50 p-4">Looking for a passage? <Link className="link" to={chapterPath(reference.book.slug, reference.chapter, reference.verse, asked ? version : undefined)}>Open {refLabel(reference.book, reference.chapter, reference.verse, reference.endVerse)}</Link></p>
        )}
        {progress && (
          <div role="status">
            <p>Searching {progress[0]} of {progress[1]} books.{!isApp && ' The first search downloads the text, about 1.5 MB.'}</p>
            <progress className="mt-3 h-3 w-full accent-forest-700" value={progress[0]} max={progress[1]} aria-label="Search progress" />
          </div>
        )}
        {error && <EmptyState title="The search could not finish" onReset={() => setAttempt((a) => a + 1)} resetLabel="Try again"><p>Check your internet connection. Searching one book uses less data.</p></EmptyState>}
        {!q && <EmptyState title="What are you looking for?"><p>Try a word such as <Link className="link" to="?q=mercy">mercy</Link>, a phrase such as <Link className="link" to={`?q=${encodeURIComponent('"fear not"')}`}>“fear not”</Link>, or a passage such as <Link className="link" to={chapterPath('psalms', 121)}>Psalm 121</Link>.</p></EmptyState>}
        {state && (state.total === 0 ? (
          <EmptyState title={`No verses found for “${q.replace(/["“”]/g, '')}”`}><p>Try fewer words, a different spelling or another translation. The King James Version uses older words, such as “charity” for love.</p></EmptyState>
        ) : (
          <>
            <p aria-live="polite" className="text-lg font-semibold">{plural(state.total, 'verse')} found{scope !== 'all' && ` in ${scopes.find((s) => s.value === scope)?.label ?? bookBySlug(scope)?.name}`}</p>
            {state.total > state.hits.length && <p className="text-muted">Showing the first {state.hits.length}. Add another word or choose a book to narrow the list.</p>}
            <ol className="mt-4 border-t border-line">
              {state.hits.map((h) => (
                <li key={`${h.book.slug}${h.chapter}:${h.verse}`} className="border-b border-line py-4">
                  <Link to={chapterPath(h.book.slug, h.chapter, h.verse, version)} className="link text-lg">{refLabel(h.book, h.chapter, h.verse, undefined, version)}</Link>
                  <p lang={versions[version].lang} className="scripture mt-1 text-lg"><Highlight text={h.text} query={q} /></p>
                </li>
              ))}
            </ol>
          </>
        ))}
      </div>
    </>
  )
}
