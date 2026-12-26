import { site } from '../data'
import { cx } from '../utils'
import { Tbc } from './ui'

/** What happens on each day of the week, beginning with Sabbath. Today is marked. */
export function WeeklyProgramme({ details, className }: { details?: boolean; className?: string }) {
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long' })
  return (
    <div className={className}>
      <ul className="card divide-y divide-line overflow-hidden">
        {site.services.map((s) => (
          <li key={s.name} className={cx('grid grid-cols-[6.75rem_1fr] gap-x-4 px-5 py-3.5 sm:grid-cols-[8rem_1fr] sm:px-7', s.day === today && 'bg-gold-100')}>
            <p className="pt-0.5"><span className="font-semibold">{s.day}</span>{s.day === today && <span className="block text-base text-gold-700">Today</span>}</p>
            <div>
              <h3 className="text-xl leading-snug">{s.name}</h3>
              {s.time && <p className="font-semibold text-forest-700">{s.time}</p>}
              {details && <p className="mt-0.5 text-muted">{s.description}</p>}
            </div>
          </li>
        ))}
      </ul>
      {site.services.some((s) => !s.time) && <p className="mt-3 text-muted">Times for the other days: <Tbc /></p>}
    </div>
  )
}
