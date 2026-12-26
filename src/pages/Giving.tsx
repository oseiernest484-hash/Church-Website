import { Link } from 'react-router-dom'
import seo from '../data/seo.json'
import { site } from '../data'
import { usePageMeta } from '../hooks'
import { chapterPath } from '../services/bible'
import { GivingDetails } from '../components/GivingDetails'
import { Notice, PageHeader, PhoneLinks, Section } from '../components/ui'

const topics: { title: string; body: string[]; refs: [string, string, number, number][] }[] = [
  { title: 'Christian stewardship', body: ['Everything we have comes from God. Stewardship means caring for His gifts faithfully: our time, abilities, health, possessions and the earth itself.', 'Giving is therefore an act of worship. It begins with gratitude, not with pressure.'], refs: [['Psalm 24:1', 'psalms', 24, 1], ['1 Peter 4:10', '1-peter', 4, 10]] },
  { title: 'Tithe', body: ['Tithe is a tenth of our income, which we return to God. Adventists use tithe to support the gospel ministry, including pastors and Bible workers.', 'It is received by the local church and passed on to the conference. It is not used for local building or running costs.'], refs: [['Malachi 3:10', 'malachi', 3, 10], ['Leviticus 27:30', 'leviticus', 27, 30]] },
  { title: 'Offerings', body: ['Offerings are gifts beyond the tithe. They support the local church, mission work and people in need.', 'Each person decides what to give, according to what they have.'], refs: [['2 Corinthians 9:7', '2-corinthians', 9, 7], ['1 Corinthians 16:2', '1-corinthians', 16, 2]] },
  { title: 'Generosity', body: ['Jesus praised a widow who gave two small coins, because she gave from the heart. Time, skill, a meal or a visit can be a generous gift too.'], refs: [['Mark 12:43', 'mark', 12, 43], ['Acts 20:35', 'acts', 20, 35]] },
  { title: 'Supporting church programmes', body: ['Gifts help to run children’s classes, youth work, health outreach, evangelism, music and community service. You can also support a programme by volunteering.'], refs: [['Hebrews 13:16', 'hebrews', 13, 16]] },
]

export default function Giving() {
  usePageMeta(...(seo['/giving'] as [string, string]))
  return (
    <>
      <PageHeader title="Giving and Stewardship" intro="Why Christians give, and how giving supports the work of the church." />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[7fr_4fr] lg:gap-16">
          <div className="space-y-10">
            {topics.map((t) => (
              <section key={t.title} className="border-t border-line pt-7 first:border-0 first:pt-0">
                <h2 className="text-3xl">{t.title}</h2>
                <div className="prose-church mt-3 text-lg">{t.body.map((b) => <p key={b}>{b}</p>)}</div>
                <p className="mt-3">Read {t.refs.map(([l, b, c, v], i) => <span key={l}>{i > 0 && ' and '}<Link className="link" to={chapterPath(b, c, v)}>{l}</Link></span>)}</p>
              </section>
            ))}
          </div>
          <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
            <div className="card border-t-4 border-t-gold-500 p-6">
              <h2 className="text-2xl">How to give</h2>
              <p className="mt-3">Members and visitors may give during worship services.</p>
              <h3 className="mb-2 mt-5 text-xl">Give by mobile money</h3>
              <GivingDetails />
              <Link to="/ministries" className="btn btn-line mt-5 w-full">Volunteer in a ministry</Link>
            </div>
            <Notice title="Protect yourself from fraud">
              <p>This website does not take payments. Before you confirm, check that your phone shows the name {site.giving.accountName}.</p>
              <p>If the name is different, or someone asks you to send money to another number, stop and call the church on <PhoneLinks className="link" />.</p>
            </Notice>
          </aside>
        </div>
      </Section>
    </>
  )
}
