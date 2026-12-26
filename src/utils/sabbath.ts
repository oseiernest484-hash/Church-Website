/**
 * Sabbath runs from sunset on Friday to sunset on Saturday. The times are
 * worked out from the sun's position (NOAA formula), not from a stored table.
 */
const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

/** Sunset for a calendar day at the given place, as an exact moment in time. */
export function sunset(year: number, month: number, day: number, latitude: number, longitude: number): Date {
  const start = Date.UTC(year, 0, 0)
  const doy = Math.floor((Date.UTC(year, month, day) - start) / 86400000)
  const daysInYear = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000
  const g = ((2 * Math.PI) / daysInYear) * (doy - 1 + (18 - 12) / 24)
  const eqTime =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  const ha = deg(
    Math.acos(Math.cos(rad(90.833)) / (Math.cos(rad(latitude)) * Math.cos(decl)) - Math.tan(rad(latitude)) * Math.tan(decl)),
  )
  const minutesUTC = 720 - 4 * (longitude - ha) - eqTime
  return new Date(Date.UTC(year, month, day) + Math.round(minutesUTC) * 60000)
}

export interface SabbathTimes {
  begins: Date
  ends: Date
  isNow: boolean
}

/** Ghana keeps GMT all year, so UTC calendar days are also local days. */
export function sabbathTimes(now: Date, latitude: number, longitude: number): SabbathTimes {
  const at = (offset: number) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offset))
    return sunset(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), latitude, longitude)
  }
  const day = now.getUTCDay()
  let toFriday = (5 - day + 7) % 7
  if (day === 6) toFriday = now < at(0) ? -1 : 6
  const begins = at(toFriday)
  const ends = at(toFriday + 1)
  return { begins, ends, isNow: now >= begins && now < ends }
}

const zone = 'Africa/Accra'
export const formatSunset = (d: Date) =>
  d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: zone })
export const formatSunsetDay = (d: Date) =>
  d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: zone })
