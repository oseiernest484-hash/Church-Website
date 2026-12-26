import { Link } from 'react-router-dom'
import seo from '../data/seo.json'
import { beliefs, officialLinks } from '../data'
import { usePageMeta } from '../hooks'
import { chapterPath, parseReference } from '../services/bible'
import { BackLink, PageHeader, Section } from '../components/ui'

export default function Beliefs() {
  usePageMeta(...(seo['/about/beliefs'] as [string, string]))
  return (
    <>
      <PageHeader title="Our Beliefs" intro="A short summary, in plain words, of the 28 Fundamental Beliefs of Seventh-day Adventists." />
      <Section>
        <div className="max-w-3xl">
          <BackLink to="/about">About Us</BackLink>
          <p className="mt-4 text-lg">These summaries were written for this website to help new readers. For the exact wording adopted by the world church, read the <a className="link" href={officialLinks.beliefs} target="_blank" rel="noreferrer">official statement on adventist.org</a>.</p>
        </div>
        {beliefs.map((c) => (
          <section key={c.category} id={c.category.toLowerCase().replace(' ', '-')} className="mt-14 grid gap-x-12 border-t-4 border-gold-400 pt-6 lg:grid-cols-[14rem_1fr]">
            <h2 className="text-3xl">{c.category}</h2>
            <ol className="max-w-3xl">
              {c.beliefs.map((b) => {
                const r = parseReference(b.reference)
                return (
                  <li key={b.number} value={b.number} className="grid grid-cols-[2.75rem_1fr] border-b border-line py-5 first:max-lg:pt-3 lg:first:pt-1">
                    <span className="font-serif text-2xl font-bold text-forest-600" aria-hidden="true">{b.number}</span>
                    <div>
                      <h3 className="text-2xl">{b.title}</h3>
                      <p className="mt-1.5 text-lg">{b.summary}</p>
                      <p className="mt-1.5">{r ? <Link className="link" to={chapterPath(r.book.slug, r.chapter, r.verse)}>{b.reference}</Link> : b.reference}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </Section>
    </>
  )
}
