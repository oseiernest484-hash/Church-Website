import { site } from '../data'
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { repository } from '../services/repository'
import type { Collections, CollectionName } from '../types'

/** Published records only. This is what visitors see. */
export function useCollection<K extends CollectionName>(name: K): Collections[K][] {
  const all = useAllRecords(name)
  return useMemo(() => all.filter((r) => r.status === 'published'), [all])
}

/** Every record, including drafts and archived ones. Used by the dashboard. */
export function useAllRecords<K extends CollectionName>(name: K): Collections[K][] {
  return useSyncExternalStore(repository.subscribe, () => repository.snapshot(name))
}

const PREFIX = 'sda-santasi:'

/** Preferences kept on this device. Works in memory if the browser blocks storage. */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  const update = useCallback(
    (next: T | ((prev: T) => T)) =>
      setValue((prev) => {
        const v = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
        try {
          localStorage.setItem(PREFIX + key, JSON.stringify(v))
        } catch {
          /* storage is full or blocked: keep the value for this visit only */
        }
        return v
      }),
    [key],
  )
  return [value, update] as const
}

export function clearLocalData() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    /* nothing stored */
  }
}

export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title.includes(site.shortName) ? title : `${title} | ${site.shortName}`
    const set = (selector: string, value: string) => document.querySelector(selector)?.setAttribute('content', value)
    set('meta[property="og:title"]', document.title)
    if (description) {
      set('meta[name="description"]', description)
      set('meta[property="og:description"]', description)
    }
  }, [title, description])
}

/** Gives results a moment to settle while someone is typing. */
export function useDebounced<T>(value: T, ms = 200) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}
