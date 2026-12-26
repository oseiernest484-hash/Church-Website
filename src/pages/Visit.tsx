import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import seo from '../data/seo.json'
import { site } from '../data'
import { usePageMeta } from '../hooks'
import { MessageForm } from '../components/MessageForm'
import { WeeklyProgramme } from '../components/WeeklyProgramme'
import { Photo, PhotoCredit } from '../components/Photo'
import { SabbathPanel } from '../components/SabbathPanel'
import { PageHeader, PhoneLinks, Section, Tbc, Value } from '../components/ui'

const expect = [
  ['When you arrive', 'Someone at the door will greet you and show you to a seat. You may arrive a little early or slip in quietly during a song.'],
  ['Sabbath School', 'From 9:00 am to 10:30 am. We begin with Bible study in small classes. You can join in or simply listen. Children have their own classes.'],
  ['Divine Service', 'From 11:00 am to 1:00 pm. We sing, pray, read Scripture and hear a sermon. An offering is collected, and visitors are not expected to give.'],
  ['Afterwards', 'People often stay to talk. Please say hello, and ask us anything you like. The afternoon programme is from 3:00 pm to 6:00 pm.'],
]
const faq = [
  ['Why do you worship on Saturday?', 'The Bible calls the seventh day the Sabbath of the Lord (Exodus 20:8-11). Jesus kept it, and we keep it from sunset on Friday to sunset on Saturday.'],
  ['What should I wear?', 'Many members dress formally for worship, often in suits, dresses or Ghanaian cloth. Wear something modest that you feel comfortable in. You are welcome as you are.'],
  ['May I bring my children?', 'Yes. There are Sabbath School classes for children, and families worship together during the main service.'],
  ['Do I need to be an Adventist?', 'No. Everyone is welcome to worship with us, whatever their background.'],
  ['May I take part in the Lord’s Supper?', 'Yes. Adventists practise open communion, so all believing Christians may take part when it is held. The service includes the washing of feet.'],
  ['Which language is used?', site.languages && `We use ${site.languages}.`],
  ['Is there parking?', site.parking],
  ['Can you help visitors with disabilities?', site.accessibility],
] as const

export default function Visit() {
  usePageMeta(...(seo['/visit'] as [string, string]))
  const { contact } = site
  return (
    <>
      <PageHeader title="Visit Our Church" intro="Akwaaba! We would love to meet you. Here is what a first visit is like." photo="womenInWorship">
        <div className="flex flex-wrap gap-3"><a href="#directions" className="btn btn-gold">Find the church</a><a href="#tell-us" className="btn btn-line-light">Tell us you are coming</a></div>
      </PageHeader>
      <Section>
        <div className="grid gap-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
          <div>
            <h2 className="text-3xl sm:text-4xl">What to expect</h2>
            <ol className="mt-7 border-l-4 border-gold-400">
              {expect.map(([t, d]) => <li key={t} className="pb-7 pl-7 last:pb-0"><h3 className="text-2xl">{t}</h3><p className="mt-1.5 text-lg">{d}</p></li>)}
            </ol>
          </div>
          <div className="space-y-6">
            <SabbathPanel />
            <h2 className="text-2xl">Our week</h2>
            <WeeklyProgramme />
          </div>
        </div>
      </Section>
      <Section tone="mist" id="directions">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-3xl sm:text-4xl">Finding us</h2>
            <dl className="mt-6 space-y-5 text-lg">
              <div><dt className="text-muted">Area</dt><dd className="font-semibold">{site.locality}</dd></div>
              <div><dt className="text-muted">Church address</dt><dd><Value of={contact.address} /></dd></div>
              <div><dt className="text-muted">Ghana Post GPS address</dt><dd><Value of={contact.digitalAddress} /></dd></div>
              <div><dt className="text-muted">Directions</dt><dd>{contact.digitalAddress ? `Ask for Santasi Station, or enter ${contact.digitalAddress} in the GhanaPostGPS app.` : <Tbc />}</dd></div>
              <div><dt className="text-muted">Phone</dt><dd><Value of={contact.phone && <PhoneLinks className="link" />} /></dd></div>
            </dl>
            <div className="mt-7 flex flex-wrap gap-3">
              {contact.mapUrl
                ? <a className="btn btn-green" href={contact.mapUrl} target="_blank" rel="noreferrer">Open directions</a>
                : <a className="btn btn-green" href="https://www.google.com/maps/search/?api=1&query=Santasi%2C%20Kumasi%2C%20Ghana" target="_blank" rel="noreferrer">See the Santasi area on Google Maps</a>}
              <Link to="/contact" className="btn btn-line">Contact us</Link>
            </div>
            {!contact.mapUrl && <p className="mt-3 text-muted">The map opens on the Santasi area. The church’s exact location will be added when it is confirmed.</p>}
          </div>
          <figure>
            <Photo id="choirProcession" sizes="(min-width: 64rem) 36rem, 100vw" className="aspect-[4/3] w-full rounded-[6px]" />
            <figcaption className="mt-2 text-muted"><PhotoCredit id="choirProcession" /></figcaption>
          </figure>
        </div>
      </Section>
      <Section>
        <h2 className="text-3xl sm:text-4xl">Questions visitors ask</h2>
        <div className="mt-6 max-w-3xl border-t border-line">
          {faq.map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 font-serif text-xl font-bold text-forest-900 [&::-webkit-details-marker]:hidden">{q}<ChevronDown className="size-5 shrink-0 text-gold-700 transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
              <p className="pb-5 pr-8 text-lg">{a ?? <Tbc />}</p>
            </details>
          ))}
        </div>
      </Section>
      <Section tone="mist" id="tell-us">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl sm:text-4xl">Tell us you are coming</h2>
          <p className="mb-7 mt-2 text-lg">This is not required. It simply helps us to welcome you by name.</p>
          <MessageForm
            subject="I would like to visit Santasi SDA Church" submitLabel="Prepare my message" email={contact.email} whatsapp={contact.whatsapp}
            fields={[
              { name: 'name', label: 'Your name', required: true, autoComplete: 'name', missing: 'Enter your name' },
              { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' },
              { name: 'people', label: 'How many people are coming?', type: 'select', options: ['Just me', '2', '3 or 4', '5 or more'] },
              { name: 'note', label: 'Anything we should know?', type: 'textarea', help: 'For example, a question or something that would make your visit easier.' },
            ]}
            privacy={<p>Your details stay on this screen. <Link className="link" to="/privacy">Read our privacy information</Link></p>}
          />
        </div>
      </Section>
    </>
  )
}
