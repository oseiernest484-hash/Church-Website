import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import seo from '../../data/seo.json'
import { usePageMeta } from '../../hooks'
import { useBibleData } from '../../hooks/useBibleData'
import { chapterPath, planReading, readingLabel, readingPlans, type ReadingPlan } from '../../services/bible'
import { cx, plural } from '../../utils'
import { BibleTabs, StorageNote } from './shared'

const Links = ({ plan, day }: { plan: ReadingPlan; day: number }) => (
  <>{planReading(plan, day).map((r) => <Link key={r.book.slug} className="link inline-flex min-h-11 items-center" to={chapterPath(r.book.slug, r.from)}>{readingLabel(r)}</Link>)}</>
)

function Plan({ plan, done, onStart, onStop, onDay }: { plan: ReadingPlan; done?: number[]; onStart: () => void; onStop: () => void; onDay: (day: number) => void }) {
  const [all, setAll] = useState(false)
  const days = Array.from({ length: plan.days }, (_, i) => i + 1)
  const next = days.find((d) => !done?.includes(d))
  return (
    <li id={plan.id} className={cx('card flex flex-col p-6', done && 'border-t-4 border-t-gold-500')}>
      <h2 className="text-2xl">{plan.title}</h2>
      <p className="mt-1 text-muted">{plan.days} days</p>
      <p className="mt-3">{plan.description}</p>
      {!done ? <button type="button" className="btn btn-green mt-5 self-start" onClick={onStart} aria-label={`Start plan: ${plan.title}`}>Start this plan</button> : (
        <>
          <progress className="mt-5 h-3 w-full accent-forest-700" max={plan.days} value={done.length} aria-label={`${plan.title}: days finished`} />
          <p className="mt-1 text-muted">{done.length} of {plural(plan.days, 'day')} finished</p>
          {next ? (
            <div className="mt-4 rounded-[6px] bg-forest-50 p-4">
              <h3 className="text-xl">Day {next}</h3>
              <p className="flex flex-wrap gap-x-5 text-lg"><Links plan={plan} day={next} /></p>
              <button type="button" className="btn btn-green btn-small mt-3" onClick={() => onDay(next)} aria-label={`Finish day ${next} of ${plan.title}`}><Check className="size-4" aria-hidden="true" />I have read this</button>
            </div>
          ) : <p className="mt-4 rounded-[6px] bg-gold-100 p-4 font-serif text-xl">You have finished this plan. Well done.</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn btn-line btn-small" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Hide the days' : 'Show every day'}</button>
            <button type="button" className="btn btn-line btn-small" onClick={() => { if (!done.length || window.confirm(`Stop “${plan.title}” and clear its progress?`)) onStop() }}>Stop this plan</button>
          </div>
          {all && (
            <ol className="mt-4 max-h-96 overflow-y-auto border-y border-line" tabIndex={0} aria-label={`Days of ${plan.title}`}>
              {days.map((d) => (
                <li key={d} className="flex items-center gap-3 border-b border-line last:border-0">
                  <label className="flex min-h-11 w-24 shrink-0 cursor-pointer items-center gap-2 font-semibold"><input type="checkbox" className="size-5 accent-forest-700" checked={done.includes(d)} onChange={() => onDay(d)} />Day {d}</label>
                  <span className="flex flex-wrap gap-x-4"><Links plan={plan} day={d} /></span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </li>
  )
}

export default function ReadingPlans() {
  usePageMeta(...(seo['/online-bible/plans'] as [string, string]))
  const d = useBibleData()
  const list = [...readingPlans].sort((a, b) => Number(!!d.plans[b.id]) - Number(!!d.plans[a.id]))
  return (
    <>
      <BibleTabs current="/online-bible/plans" />
      <div className="wrap py-10 sm:py-14">
        <h1 className="text-4xl sm:text-5xl">Bible reading plans</h1>
        <p className="mt-4 max-w-2xl text-lg">Choose a plan and read at your own pace. If you miss a day, it waits for you.</p>
        <ul className="mt-8 grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => <Plan key={p.id} plan={p} done={d.plans[p.id]} onStart={() => d.startPlan(p.id)} onStop={() => d.stopPlan(p.id)} onDay={(day) => d.togglePlanDay(p.id, day)} />)}
        </ul>
        <div className="mt-10 max-w-3xl text-base text-muted"><StorageNote /></div>
      </div>
    </>
  )
}
