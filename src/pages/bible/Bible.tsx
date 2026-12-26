import { useState } from 'react'
import { Link } from 'react-router-dom'
import seo from '../../data/seo.json'
import { dailyVerses } from '../../data'
import { useBibleData } from '../../hooks/useBibleData'
import { usePageMeta } from '../../hooks'
import { bookBySlug, books, chapterPath, readingForDay, refLabel, versions } from '../../services/bible'
import type { BibleBook } from '../../types'
import { cx, pageUrl } from '../../utils'
import { dayOfYear } from '../../utils/dates'
import { CopyButton, PageHeader, Section, ShareButton } from '../../components/ui'
import { BibleSearchBox, BibleTabs } from './shared'

function BookList({ title, list, open, onOpen, read }: { title: string; list: BibleBook[]; open?: string; onOpen: (slug?: string) => void; read: Record<string, number[]> }) {
  return (
    <div id={list[0].testament} className="scroll-mt-20">
      <h2 className="text-3xl">{title}</h2>
      <ul className="mt-4 border-t border-line">
        {list.map((b) => {
          const isOpen = open === b.slug
          const done = read[b.slug]?.length ?? 0
          return (
            <li key={b.slug} className="border-b border-line">
              <button type="button" aria-expanded={isOpen} aria-controls={`chapters-${b.slug}`} onClick={() => onOpen(isOpen ? undefined : b.slug)} className={cx('flex min-h-12 w-full items-center justify-between gap-4 px-2 text-left hover:bg-forest-50', isOpen && 'bg-forest-50')}>
                <span className="font-serif text-xl">{b.name}</span>
                <span className="text-muted">{done > 0 ? `${done} of ${b.chapters} read` : b.chapters === 1 ? '1 chapter' : `${b.chapters} chapters`}</span>
              </button>
              {isOpen && (
                <ol id={`chapters-${b.slug}`} className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-1.5 bg-forest-50 px-2 pb-4 pt-1">
                  {Array.from({ length: b.chapters }, (_, i) => i + 1).map((c) => {
                    const isRead = read[b.slug]?.includes(c)
                    return (
                      <li key={c}>
                        <Link to={chapterPath(b.slug, c)} aria-label={`${refLabel(b, c)}${isRead ? ', read' : ''}`} className={cx('flex h-12 items-center justify-center rounded-[4px] border font-semibold', isRead ? 'border-forest-800 bg-forest-800 text-white hover:bg-forest-700' : 'border-forest-200 bg-white hover:border-forest-800')}>{c}</Link>
                      </li>
                    )
                  })}
                </ol>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function Bible() {
  usePageMeta(...(seo['/online-bible'] as [string, string]))
  const { history, read } = useBibleData()
  const [open, setOpen] = useState<string>()
  const day = dayOfYear()
  const verse = dailyVerses[day % dailyVerses.length]
  const reading = readingForDay(day)
  const last = history[0]
  const lastBook = last && bookBySlug(last.slug)

  return (
    <>
      <PageHeader title="Online Bible" intro="All 66 books in English and Asante Twi, ready to read, search and share." photo="bibleHands" compact>
        <BibleSearchBox />
      </PageHeader>
      <BibleTabs current="/online-bible" />
      <Section className="!py-12">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card p-6">
            <h2 className="text-2xl">Today’s reading</h2>
            <p className="mt-1 text-muted">Day {Math.min(day, 365)} of a one-year plan</p>
            <ul className="mt-4 space-y-1">
              {reading.map((r) => (
                <li key={r.book.slug}>
                  <Link className="link inline-flex min-h-11 items-center text-lg" to={chapterPath(r.book.slug, r.from)}>{refLabel(r.book, r.from)}{r.to > r.from && ` to ${r.to}`}</Link>
                </li>
              ))}
            </ul>
            <Link to="/online-bible/plans" className="btn btn-line btn-small mt-4">See all reading plans</Link>
          </div>
          <div className="card p-6">
            <h2 className="text-2xl">Today’s verse</h2>
            <blockquote className="scripture mt-3 text-lg">{verse.text}</blockquote>
            <p className="mt-2"><Link className="link" to={chapterPath(verse.book, verse.chapter, verse.verse)}>{verse.reference}</Link> (KJV)</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <CopyButton text={`${verse.text}\n${verse.reference} (KJV)`} />
              <ShareButton title={verse.reference} text={`${verse.text}\n${verse.reference} (KJV)`} url={pageUrl(chapterPath(verse.book, verse.chapter, verse.verse))} />
            </div>
          </div>
          <div className="card p-6">
            <h2 className="text-2xl">{lastBook ? 'Continue reading' : 'Begin with the Gospel'}</h2>
            {lastBook ? (
              <>
                <p className="mt-3 font-serif text-2xl">{refLabel(lastBook, last.chapter)}</p>
                <Link to={chapterPath(last.slug, last.chapter)} className="btn btn-green mt-5">Continue</Link>
              </>
            ) : (
              <>
                <p className="mt-3">New to the Bible? John tells the story of Jesus in 21 short chapters.</p>
                <Link to={chapterPath('john', 1)} className="btn btn-green mt-5">Read John 1</Link>
              </>
            )}
          </div>
        </div>
        <p className="-mb-6 mt-10 flex gap-6 lg:hidden"><a className="link inline-flex min-h-11 items-center" href="#old">Old Testament</a><a className="link inline-flex min-h-11 items-center" href="#new">New Testament</a></p>
        <div className="mt-14 grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <BookList title="Old Testament" list={books.filter((b) => b.testament === 'old')} open={open} onOpen={setOpen} read={read} />
          <BookList title="New Testament" list={books.filter((b) => b.testament === 'new')} open={open} onOpen={setOpen} read={read} />
        </div>
        <div className="mt-14 max-w-3xl text-muted">
          <h2 className="text-2xl">About these translations</h2>
          <p className="mt-2">Open any chapter and select “Twi and English together” to read two translations side by side. Every translation here is complete and may be published freely. No outside service is needed to read them.</p>
          <ul className="mt-3 space-y-1.5">
            {Object.values(versions).map((v) => <li key={v.short}><strong className="text-charcoal">{v.label}.</strong> {v.note}</li>)}
          </ul>
          <p className="mt-3">The NIV, NLT, NKJV, ESV and other copyrighted versions can be added only with their publishers’ permission. Until then, each chapter links to them on Bible Gateway.</p>
        </div>
      </Section>
    </>
  )
}
