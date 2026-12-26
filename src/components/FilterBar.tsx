import { SearchField, SelectField } from './ui'

/** The same search and category controls on every library page. */
export function FilterBar({ query, onQuery, category, onCategory, options, label, placeholder }: { query: string; onQuery: (v: string) => void; category: string; onCategory: (v: string) => void; options: string[]; label: string; placeholder: string }) {
  return (
    <div className="border-b border-line bg-mist py-7">
      <div className="wrap grid gap-4 sm:grid-cols-[2fr_1fr]">
        <SearchField value={query} onChange={onQuery} label={label} placeholder={placeholder} />
        <SelectField label="Category" value={category} onChange={onCategory} options={['All', ...options]} />
      </div>
    </div>
  )
}
