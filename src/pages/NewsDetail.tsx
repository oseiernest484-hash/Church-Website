import { useParams } from 'react-router-dom'
import { useCollection, usePageMeta } from '../hooks'
import { pageUrl } from '../utils'
import { formatDate } from '../utils/dates'
import { NewsCard } from '../components/cards'
import { MissingRecord } from '../components/MissingRecord'
import { Photo, PhotoCredit } from '../components/Photo'
import { BackLink, Notice, Section, ShareButton } from '../components/ui'

export default function NewsDetail() {
  const { slug } = useParams()
  const all = useCollection('news')
  const a = all.find((x) => x.slug === slug)
  usePageMeta(a?.headline ?? 'Article not found', a?.excerpt)
  if (!a) return <MissingRecord title="That article was not found" to="/news" label="See all news" />
  return (
    <>
      <article className="wrap max-w-[56rem] py-8 sm:py-12">
        <BackLink to="/news">All news</BackLink>
        <h1 className="mt-4 text-4xl sm:text-5xl">{a.headline}</h1>
        <p className="mt-4 text-muted">{a.author}, {formatDate(a.date)}. {a.category}</p>
        <figure className="mt-7">
          <Photo id={a.photo} eager sizes="(min-width: 56rem) 52rem, 100vw" className="aspect-[16/9] w-full rounded-[6px]" />
          <figcaption className="mt-2 text-muted"><PhotoCredit id={a.photo} /></figcaption>
        </figure>
        <div className="prose-church mt-8 max-w-[42rem] text-xl">{a.body.map((p, i) => <p key={i}>{p}</p>)}</div>
        {a.isSample && <Notice className="mt-8 max-w-[42rem]">This is a sample article.</Notice>}
        <div className="mt-8"><ShareButton label="Share article" title={a.headline} url={pageUrl(`/news/${a.slug}`)} /></div>
      </article>
      <Section tone="mist"><h2 className="mb-7 text-3xl">More news</h2><div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{all.filter((x) => x.id !== a.id).slice(0, 3).map((x) => <NewsCard key={x.id} article={x} />)}</div></Section>
    </>
  )
}
