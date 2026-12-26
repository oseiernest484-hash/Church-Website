import { useMemo } from 'react'
import seo from '../data/seo.json'
import { categories } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { useFilters } from '../hooks/useFilters'
import { matches, plural } from '../utils'
import { NewsCard } from '../components/cards'
import { FilterBar } from '../components/FilterBar'
import { EmptyState, PageHeader, ResultCount, Section } from '../components/ui'

export default function News() {
  usePageMeta(...(seo['/news'] as [string, string]))
  const all = useCollection('news')
  const f = useFilters()
  const list = useMemo(() => all.filter((a) => (f.category === 'All' || a.category === f.category) && matches(f.query, a.headline, a.excerpt, a.author, a.body.join(' '))).sort((a, b) => b.date.localeCompare(a.date)), [all, f.query, f.category])
  return (
    <>
      <PageHeader title="News and Announcements" intro="Notices, reports and stories from the church and its ministries." photo="registrationDesk" compact />
      <FilterBar query={f.query} onQuery={f.setQuery} category={f.category} onCategory={f.setCategory} options={categories.news} label="Search news" placeholder="Headline, ministry or topic" />
      <Section className="!pt-10">
        <h2 className="sr-only">Articles</h2>
        <ResultCount>{plural(list.length, 'article')}</ResultCount>
        {list.length ? <div className="mt-6 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{list.map((a) => <NewsCard key={a.id} article={a} />)}</div> : <div className="mt-4"><EmptyState title="No article matches your search" onReset={f.reset} /></div>}
      </Section>
    </>
  )
}
