import type { Collections, CollectionName } from '../types'
import { resolveDate } from '../utils/dates'
import ministries from '../data/ministries.json'
import sermons from '../data/sermons.json'
import chorals from '../data/chorals.json'
import events from '../data/events.json'
import news from '../data/news.json'
import gallery from '../data/gallery.json'

/**
 * THE ONLY PLACE THAT KNOWS WHERE CONTENT COMES FROM.
 *
 * Pages read content through `useCollection` and never import JSON directly.
 * To move to a database or CMS later, write another object with this interface
 * (for example one that calls an API) and export it as `repository`. No page
 * has to change.
 */
export interface ContentRepository {
  /** Returns what is available right now, without waiting. */
  snapshot<K extends CollectionName>(name: K): Collections[K][]
  /** Loads the latest records. A remote version would call its API here. */
  load<K extends CollectionName>(name: K): Promise<Collections[K][]>
  /** Replaces the records. In this version changes live in memory until the page reloads. */
  save<K extends CollectionName>(name: K, records: Collections[K][]): Promise<void>
  reset(): void
  subscribe(listener: () => void): () => void
}

type Store = { [K in CollectionName]: Collections[K][] }

const withDates = <T,>(rows: T[]): T[] =>
  rows.map((r) => {
    const date = (r as { date?: string }).date
    return date ? { ...r, date: resolveDate(date) } : r
  })

const initial = (): Store => ({
  ministries: ministries as Store['ministries'],
  sermons: withDates(sermons as Store['sermons']),
  chorals: withDates(chorals as Store['chorals']),
  events: withDates(events as Store['events']),
  news: withDates(news as Store['news']),
  gallery: gallery as Store['gallery'],
})

function createLocalRepository(): ContentRepository {
  let store = initial()
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((l) => l())
  return {
    snapshot: (name) => store[name],
    load: async (name) => store[name],
    save: async (name, records) => {
      store = { ...store, [name]: records }
      notify()
    },
    reset: () => {
      store = initial()
      notify()
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

export const repository: ContentRepository = createLocalRepository()
