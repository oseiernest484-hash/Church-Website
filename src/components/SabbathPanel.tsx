import { useEffect, useState } from 'react'
import { site } from '../data'
import { formatSunset, formatSunsetDay, sabbathTimes } from '../utils/sabbath'
import { cx } from '../utils'

/** Sabbath begins and ends at sunset, so these times change every week. */
export function SabbathPanel({ className }: { className?: string }) {
  const { latitude, longitude, label } = site.coordinatesForSunset
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])
  const { begins, ends, isNow } = sabbathTimes(now, latitude, longitude)
  return (
    <div className={cx('on-dark rounded-[6px] bg-forest-900 p-6 text-white sm:p-8', className)}>
      <h3 className="text-2xl text-white">{isNow ? 'It is Sabbath now' : 'This coming Sabbath'}</h3>
      <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {[
          [isNow ? 'Began at sunset' : 'Begins at sunset', begins],
          ['Ends at sunset', ends],
        ].map(([title, d]) => (
          <div key={title as string}>
            <dt className="text-forest-200">{title as string}</dt>
            <dd>
              <span className="block font-serif text-4xl font-bold text-gold-300">{formatSunset(d as Date)}</span>
              <span className="mt-1 block">{formatSunsetDay(d as Date)}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-base text-forest-200">Sunset calculated for {label}. Allow a minute or two either way.</p>
    </div>
  )
}
