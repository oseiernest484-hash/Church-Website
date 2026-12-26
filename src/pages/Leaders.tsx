import { Link } from 'react-router-dom'
import seo from '../data/seo.json'
import { leadership, site } from '../data'
import { usePageMeta } from '../hooks'
import { Photo } from '../components/Photo'
import { TeamCard } from '../components/cards'
import { BackLink, Heading, Notice, PageHeader, Section } from '../components/ui'

const people = 'mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3'

export default function Leaders() {
  usePageMeta(...(seo['/about/leaders'] as [string, string]))
  const { year, proposed, elders, board, groups } = leadership
  return (
    <>
      <PageHeader title="Church Leaders" intro={`The people who serve our congregation in ${year}.`} />
      <Section>
        <BackLink to="/about">About Us</BackLink>
        {proposed && <Notice className="mt-6 max-w-3xl" title={`Proposed leaders for ${year}`}>These names come from the church’s proposed leadership list. They may still change.</Notice>}
        <div className="mt-10 grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div className="on-dark self-start overflow-hidden rounded-[6px] bg-forest-900 text-white">
            {site.pastor.photo && <Photo id={site.pastor.photo} sizes="(min-width: 64rem) 30rem, 100vw" className="aspect-square w-full" />}
            <div className="p-7">
            <h2 className="text-3xl text-white">{site.pastor.name}</h2>
            <p className="mt-2 text-lg text-forest-100">{site.pastor.title}</p>
            <Link to="/#message" className="btn btn-gold mt-6">Read the pastor’s message</Link>
            </div>
          </div>
          <div>
            <h2 className="text-3xl">Elders</h2>
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {elders.map((n, i) => <li key={n} className="border-t border-line py-3 text-lg font-semibold">{n}{i === 0 && <span className="block text-base font-normal text-muted">Head elder</span>}</li>)}
            </ul>
          </div>
        </div>
      </Section>
      {groups.map((g, i) => (
        <Section key={g.title} tone={i % 2 ? 'white' : 'mist'} labelledBy={`group-${i}`}>
          <Heading id={`group-${i}`} title={g.title} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{g.teams.map((t) => <TeamCard key={t.name} team={t} />)}</ul>
        </Section>
      ))}
      <Section labelledBy="board">
        <Heading id="board" title="Church board" intro={`${site.pastor.name} is the chairman. The board has ${board.length} other members.`} />
        <ul className={people}>{board.map((n) => <li key={n} className="border-t border-line py-2.5">{n}</li>)}</ul>
      </Section>
    </>
  )
}
