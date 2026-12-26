import { site } from '../data'
import { cx } from '../utils'
import { Value } from './ui'

/** What happens on each day of the week, beginning with Sabbath. Today is marked. */
export function WeeklyProgramme({ details, className }: { details?: boolean; className?: string }) {
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long' })
  const days = [...new Set(site.services.map((s) => s.day))]
  return (
    <ul className={cx('card divide-y divide-line overflow-hidden', className)}>
      {days.map((day) => (
        <li key={day} className={cx('grid grid-cols-[6.75rem_1fr] gap-x-4 px-5 py-3.5 sm:grid-cols-[8rem_1fr] sm:px-7', day === today && 'bg-gold-100')}>
          <p className="pt-0.5"><span className="font-semibold">{day}</span>{day === today && <span className="block text-base text-gold-700">Today</span>}</p>
          <div className="space-y-3">
            {site.services.filter((s) => s.day === day).map((s) => (
              <div key={s.name}>
                <h3 className="text-xl leading-snug">{s.name}</h3>
                <p className="font-semibold text-forest-700"><Value of={s.time} /></p>
                {details && <p className="mt-0.5 text-muted">{s.description}</p>}
              </div>
            ))}
          </div>
        </li>
      ))}
    </ul>
  )
}
