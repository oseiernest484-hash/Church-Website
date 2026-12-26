/**
 * Dates are stored as "YYYY-MM-DD". Demonstration records may instead use
 * "sample:+9" (nine days from today) or "sample:sat-1" (last Saturday), so the
 * preview never looks out of date and never claims a real event date.
 */
const pad = (n: number) => String(n).padStart(2, '0')

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function resolveDate(value: string, today = new Date()): string {
  // "weekly:6" is the next Saturday, counting today.
  const weekly = /^weekly:([0-6])$/.exec(value)
  if (weekly) return toISO(new Date(today.getFullYear(), today.getMonth(), today.getDate() + ((Number(weekly[1]) - today.getDay() + 7) % 7)))
  const relative = /^sample:([+-]\d+)$/.exec(value)
  if (relative) return toISO(new Date(today.getFullYear(), today.getMonth(), today.getDate() + Number(relative[1])))
  const saturday = /^sample:sat([+-]\d+)$/.exec(value)
  if (saturday) {
    const n = Number(saturday[1])
    const day = today.getDay()
    const toNext = (6 - day + 7) % 7 || 7
    const offset = n > 0 ? toNext + (n - 1) * 7 : toNext - 7 + (n + 1) * 7
    return toISO(new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset))
  }
  return value
}

const fmt = (iso: string, options: Intl.DateTimeFormatOptions) =>
  parseISO(iso).toLocaleDateString('en-GB', options)

/** Accepts a year alone, for records whose day is not known. */
export const formatDate = (iso: string) => /^\d{4}$/.test(iso) ? iso : fmt(iso, { day: 'numeric', month: 'long', year: 'numeric' })
export const formatLongDate = (iso: string) =>
  fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const formatMonth = (d: Date) => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
export const dayOfMonth = (iso: string) => String(parseISO(iso).getDate())
export const weekdayName = (day: number) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day]
export const shortMonth = (iso: string) => fmt(iso, { month: 'short' })
export const shortWeekday = (iso: string) => fmt(iso, { weekday: 'short' })

export const dayOfYear = (d = new Date()) =>
  Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000)
