import { useSearchParams } from 'react-router-dom'

/** Keeps search and category in the address, so a filtered list can be shared or reopened with Back. */
export function useFilters() {
  const [params, setParams] = useSearchParams()
  const set = (key: string, value: string, off: string) =>
    setParams((p) => {
      const next = new URLSearchParams(p)
      if (value === off) next.delete(key)
      else next.set(key, value)
      return next
    }, { replace: true })
  const query = params.get('q') ?? ''
  const category = params.get('category') ?? 'All'
  return {
    query, category,
    active: !!query || category !== 'All',
    setQuery: (v: string) => set('q', v, ''),
    setCategory: (v: string) => set('category', v, 'All'),
    reset: () => setParams((p) => { const n = new URLSearchParams(p); n.delete('q'); n.delete('category'); return n }, { replace: true }),
  }
}
