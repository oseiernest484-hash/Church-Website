import data from '../data/sabbathSchool.json'
import { toISO } from './dates'

export interface Lesson { number: number; title: string; start: string; read: string[]; memory: string; url: string }
export interface Quarter { title: string; months: string; by: string; url: string | null; lessons: Lesson[] }

export const sabbathSchool = data as { year: string; thisWeekUrl: string; quarters: Quarter[] }

const addDays = (iso: string, days: number) => {
  const [y, m, d] = iso.split('-').map(Number)
  return toISO(new Date(y, m - 1, d + days))
}
const long = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
}

/** A lesson is studied from Sabbath to Friday, then discussed in class on the next Sabbath. */
export const classDate = (l: Lesson) => addDays(l.start, 7)
export const studyDates = (l: Lesson) => `${long(l.start)} to ${long(addDays(l.start, 6))}`
export const classDay = (l: Lesson) => `Sabbath ${long(classDate(l))}`

/** The lesson for the coming class. On Sabbath it is the lesson discussed that day. */
export const currentLesson = (today = toISO(new Date())) =>
  sabbathSchool.quarters.flatMap((q) => q.lessons).find((l) => classDate(l) >= today) ?? null
