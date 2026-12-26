import { useMemo, useState } from 'react'
import seo from '../data/seo.json'
import { useCollection, usePageMeta } from '../hooks'
import { matches } from '../utils'
import { MinistryCard } from '../components/cards'
import { EmptyState, PageHeader, SearchField, Section } from '../components/ui'

export default function Ministries() {
  usePageMeta(...(seo['/ministries'] as [string, string]))
  const all = useCollection('ministries')
  const [q, setQ] = useState('')
  const list = useMemo(() => all.filter((m) => matches(q, m.name, m.summary, m.purpose, m.activities.join(' '))), [all, q])
  return (
    <>
      <PageHeader title="Ministries" intro="Every member has something to give. Find a ministry where you can grow, serve and make friends." photo="praiseTeam" />
      <Section>
        <div className="mb-10 max-w-md"><SearchField value={q} onChange={setQ} label="Search ministries" placeholder="Prayer, health, children" /></div>
        <h2 className="sr-only">Our ministries</h2>
        {list.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((m) => <MinistryCard key={m.id} ministry={m} />)}</div>
        ) : <EmptyState title="No ministry matches your search" onReset={() => setQ('')} resetLabel="Show all ministries" />}
      </Section>
    </>
  )
}
