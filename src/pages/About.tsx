import { Link } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import seo from '../data/seo.json'
import { beliefs, officialLinks, site } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { cx } from '../utils'
import { Photo, PhotoCredit } from '../components/Photo'
import { PageHeader, Section, Tbc, Value } from '../components/ui'

const parts = [
  ['our-church', 'Our Church'], ['our-history', 'Our History'], ['our-mission', 'Our Mission'], ['our-vision', 'Our Vision'],
  ['our-beliefs', 'Our Beliefs'], ['our-leadership', 'Our Leadership'], ['our-structure', 'Church Structure'], ['our-community', 'Our Community'],
]

/** From the world church down to our own departments. The last entries are about this congregation. */
const structure: [string, string, boolean?][] = [
  ['World church', 'The General Conference of Seventh-day Adventists and its divisions. Ghana is in the West-Central Africa Division.'],
  ['Union', 'Several conferences that work together in one part of Ghana.'],
  [site.conference, 'Cares for the churches in this area and assigns pastors.'],
  [site.district, 'Neighbouring churches that share a pastor and programmes.'],
  ['Seventh-day Adventist Church, Santasi', 'The members, who meet as a congregation and choose the officers.', true],
  ['Pastor and church board', 'Plan the work of the church between members’ meetings.', true],
  ['Elders, deacons and deaconesses', 'Lead worship, care for members and look after the building.', true],
  ['Ministries and departments', 'Each has its own leader. Choose one below to learn more.', true],
]

export default function About() {
  const ministries = useCollection('ministries')
  usePageMeta(...(seo['/about'] as [string, string]))
  const h = 'text-3xl sm:text-[2.4rem]'
  const block = 'scroll-mt-24 border-t border-line pt-10'
  return (
    <>
      <PageHeader title="About Us" intro="A family of believers in Santasi, part of a worldwide church that waits for the return of Jesus." photo="choirBand" />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[14rem_1fr] lg:gap-16">
          <nav aria-label="On this page" className="lg:sticky lg:top-20 lg:self-start">
            <ul className="flex flex-wrap gap-x-5 lg:block">
              {parts.map(([id, label]) => <li key={id}><a href={`#${id}`} className="link inline-flex min-h-11 items-center">{label}</a></li>)}
            </ul>
          </nav>
          <div className="max-w-3xl space-y-14 text-lg">
            <section id="our-church" className="scroll-mt-24">
              <h2 className={h}>Our Church</h2>
              <div className="prose-church mt-4">
                <p>The Seventh-day Adventist Church in Santasi is a local congregation in Kumasi, in the Ashanti Region of Ghana. We are part of the {site.district} and the {site.conference}. We gather each Sabbath to worship, study the Bible and encourage one another.</p>
                <p>Our name says two things about us. “Seventh-day” refers to the Sabbath, which we keep on Saturday as the Bible teaches. “Adventist” means that we look forward to the second coming, or advent, of Jesus Christ.</p>
              </div>
            </section>

            <section id="our-history" className={block}>
              <h2 className={h}>Our History</h2>
              <h3 className="mt-6 text-2xl">The church in Santasi</h3>
              {site.history && <p className="mt-2">{site.history}</p>}
              <ol className="mt-4 space-y-6 border-l-4 border-gold-400 pl-6">
                {site.milestones.map(([y, t]) => <li key={y}><span className="block font-serif text-3xl font-bold text-forest-700">{y}</span>{t}</li>)}
              </ol>
              {!site.history && <p className="mt-5"><Tbc>The full story of how the church began will be added from church records</Tbc></p>}
              <h3 className="mt-8 text-2xl">The Adventist Church in Ghana and the world</h3>
              <ol className="mt-4 space-y-6 border-l-4 border-gold-400 pl-6">
                {[
                  ['1863', 'The Seventh-day Adventist Church is formally organised in the United States, after a widespread revival of interest in the return of Christ.'],
                  ['1888', 'Adventist literature reaches Apam, on the coast of what is now Ghana. Francis I. U. Dolphijn reads it, accepts its message and begins to share it.'],
                  ['1897', 'On 27 March, Pastor Dudley Hale baptises Dolphijn, two of his sons and George Grant. Church historians record this as the first Adventist baptism in West Africa.'],
                ].map(([y, t]) => (
                  <li key={y}><span className="block font-serif text-3xl font-bold text-forest-700">{y}</span>{t}</li>
                ))}
              </ol>
              <p className="mt-5 text-base text-muted">Sources: <a className="link" href="https://dacb.org/stories/ghana/dolphijn-francis/" target="_blank" rel="noreferrer">Dictionary of African Christian Biography</a>, <a className="link" href="https://www.adventistworld.org/?p=24220" target="_blank" rel="noreferrer">Adventist World</a> and <a className="link" href="https://adventist.news/en/news/history-of-the-28-fundamental-beliefs" target="_blank" rel="noreferrer">Adventist News Network</a>.</p>
            </section>

            <section id="our-mission" className={block}>
              <h2 className={h}>Our Mission</h2>
              <div className="prose-church mt-4">
                {site.mission ? <p>{site.mission}</p> : (
                  <>
                    <p>We want to help people know Jesus, follow Him and prepare for His return. We share this mission with Adventists around the world, who draw it from the call of Jesus in Matthew 28 and the three angels’ messages of Revelation 14.</p>
                    <p><Tbc>Local mission statement to be approved by the church board</Tbc></p>
                  </>
                )}
              </div>
            </section>

            <section id="our-vision" className={block}>
              <h2 className={h}>Our Vision</h2>
              <div className="prose-church mt-4">
                {site.vision ? <p>{site.vision}</p> : (
                  <>
                    <p className="font-serif text-2xl font-bold text-forest-800">{site.slogan}</p>
                    <p><Tbc>Vision statement to be approved by the church board</Tbc></p>
                  </>
                )}
              </div>
            </section>

            <section id="our-beliefs" className={block}>
              <h2 className={h}>Our Beliefs</h2>
              <div className="prose-church mt-4">
                <p>Seventh-day Adventists accept the Bible as the only source of their beliefs. They describe their understanding of Scripture in 28 Fundamental Beliefs, which are grouped into six areas.</p>
              </div>
              <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
                {beliefs.map((c) => (
                  <li key={c.category} className="border-t border-line py-4">
                    <h3 className="text-xl"><Link className="hover:underline" to={`/about/beliefs#${c.category.toLowerCase().replace(' ', '-')}`}>{c.category}</Link></h3>
                    <p className="text-base text-muted">{c.beliefs.map((b) => b.title).join(', ')}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link className="btn btn-green" to="/about/beliefs">Read a summary of all 28</Link>
                <a className="btn btn-line" href={officialLinks.beliefs} target="_blank" rel="noreferrer">Official statement on adventist.org</a>
              </div>
            </section>

            <section id="our-leadership" className={block}>
              <h2 className={h}>Our Leadership</h2>
              <p className="mt-4">Members of the congregation choose their local officers, who serve together with the pastor assigned by the conference.</p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {site.leadership.map((l) => (
                  <li key={l.role} className="card flex gap-4 p-4">
                    {l.photo ? <Photo id={l.photo} alt={l.name ?? l.role} sizes="6rem" className="size-20 shrink-0 rounded-full" /> : <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-forest-100 text-forest-600"><UserRound className="size-10" aria-hidden="true" /></span>}
                    <div>
                      <h3 className="text-xl leading-tight">{l.role}</h3>
                      <p className="mt-1 font-semibold"><Value of={l.name} /></p>
                      <p className="mt-1 text-base leading-snug text-muted">{l.about}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section id="our-structure" className={block}>
              <h2 className={h}>Church Structure</h2>
              <p className="mt-4">Every Adventist church is part of a worldwide family. This chart shows how our congregation is organised and where it belongs.</p>
              <ol className="mt-7">
                {structure.map(([title, text, ours], i) => (
                  <li key={title} className="relative pb-7 last:pb-0">
                    {i < structure.length - 1 && <span className="absolute bottom-0 left-1/2 h-7 w-1 -translate-x-1/2 bg-gold-400" aria-hidden="true" />}
                    <div className={cx('mx-auto max-w-xl rounded-[6px] border-2 px-5 py-4 text-center', ours ? 'border-forest-800 bg-forest-900 text-white' : 'border-line bg-white')}>
                      <h3 className={cx('text-xl', ours && 'text-white')}>{title}</h3>
                      <p className={cx('text-base', ours ? 'text-forest-100' : 'text-muted')}>{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <ul className="mt-3 grid grid-cols-2 gap-3 border-t-4 border-gold-400 pt-4 text-base sm:grid-cols-3">
                {ministries.filter((m) => !m.parent).map((m) => <li key={m.id}><Link to={`/ministries/${m.slug}`} className="flex h-full min-h-14 items-center justify-center rounded-[6px] border border-line bg-forest-50 px-3 py-2 text-center font-semibold hover:border-forest-700">{m.name}</Link></li>)}
              </ul>
              <p className="mt-4 text-base text-muted">This is the usual arrangement in Adventist churches. The church board may adjust it.</p>
            </section>

            <section id="our-community" className={block}>
              <h2 className={h}>Our Community</h2>
              <div className="prose-church mt-4">
                <p>Santasi is home, and we want our neighbours to be better off because the church is here. Our ministries work in health, family life, education and practical help for people in need.</p>
              </div>
              <figure className="mt-6">
                <Photo id="womenInWorship" sizes="(min-width: 64rem) 48rem, 100vw" className="aspect-[16/9] w-full rounded-[6px]" />
                <figcaption className="mt-2 text-muted"><PhotoCredit id="womenInWorship" /></figcaption>
              </figure>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link className="btn btn-green" to="/ministries">See our ministries</Link>
                <Link className="btn btn-line" to="/visit">Visit Our Church</Link>
              </div>
            </section>
          </div>
        </div>
      </Section>
    </>
  )
}
