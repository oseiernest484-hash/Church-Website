import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import type { BibleVersion } from '../types'
import { chapterPath, parseReference } from '../services/bible'
import { classDay, studyDates, type Lesson } from '../utils/sabbathSchool'
import { cx } from '../utils'

function Passage({ text, version, label, className = 'link' }: { text: string; version?: BibleVersion; label?: string; className?: string }) {
  const r = parseReference(text.replace(/,.*/, ''))
  return r ? <Link className={cx('whitespace-nowrap', className)} to={chapterPath(r.book.slug, r.chapter, r.verse, version)}>{label ?? text.replace('-', '–')}</Link> : <>{text}</>
}

/** One week of Sabbath School. The lesson itself opens on the world church's own website. */
export function LessonCard({ lesson: l, current, className }: { lesson: Lesson; current?: boolean; className?: string }) {
  return (
    <article className={cx('card flex flex-col p-6', current && 'border-t-4 border-t-gold-500', className)}>
      <p className="text-muted">Lesson {l.number}{current && <strong className="ml-2 rounded-[3px] bg-gold-100 px-2 py-0.5 text-gold-700">This week</strong>}</p>
      <h3 className="mt-1 text-2xl leading-snug">{l.title}</h3>
      <dl className="mb-6 mt-4 space-y-3">
        <div><dt className="text-muted">Study it</dt><dd>{studyDates(l)}</dd></div>
        <div><dt className="text-muted">In class</dt><dd>{classDay(l)}, 9:00 am</dd></div>
        <div><dt className="text-muted">Read</dt><dd>{l.read.map((r, i) => <span key={r}>{i > 0 && '; '}<Passage text={r} /></span>)}</dd></div>
        <div><dt className="text-muted">Memory verse</dt><dd><Passage text={l.memory} /> (<Passage text={l.memory} version="twi" label="in Twi" />)</dd></div>
      </dl>
      <a className={cx('btn mt-auto', current ? 'btn-green' : 'btn-line')} href={l.url} target="_blank" rel="noreferrer" aria-label={`Read lesson ${l.number}, ${l.title}, on the official website`}>Read the lesson<ExternalLink className="size-5" aria-hidden="true" /></a>
    </article>
  )
}
