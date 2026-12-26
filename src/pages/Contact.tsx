import { Link } from 'react-router-dom'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import seo from '../data/seo.json'
import { site } from '../data'
import { usePageMeta } from '../hooks'
import { MessageForm } from '../components/MessageForm'
import { PageHeader, Section, Tbc, Value } from '../components/ui'

export default function Contact() {
  usePageMeta(...(seo['/contact'] as [string, string]))
  const { contact, social } = site
  const items = [
    { icon: MapPin, title: 'Address', rows: [['Area', site.locality], ['Street address', contact.address], ['Ghana Post GPS', contact.digitalAddress]] },
    { icon: Phone, title: 'Telephone', rows: [['Church office', contact.phone && <a className="link" href={`tel:${contact.phone}`}>{contact.phone}</a>], ['WhatsApp', contact.whatsapp]] },
    { icon: Mail, title: 'Email', rows: [['General enquiries', contact.email && <a className="link" href={`mailto:${contact.email}`}>{contact.email}</a>]] },
    { icon: Clock, title: 'Office hours', rows: [['Open', contact.officeHours]] },
  ] as const
  return (
    <>
      <PageHeader title="Contact Us" intro="Ask a question, plan a visit or speak to a ministry leader." />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div>
            <ul className="space-y-7">
              {items.map(({ icon: Icon, title, rows }) => (
                <li key={title} className="flex gap-5">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-[4px] bg-forest-800 text-gold-300"><Icon className="size-6" aria-hidden="true" /></span>
                  <div><h2 className="text-2xl">{title}</h2><dl className="mt-1 space-y-1">{rows.map(([k, v]) => <div key={k}><dt className="inline text-muted">{k}: </dt><dd className="inline"><Value of={v} /></dd></div>)}</dl></div>
                </li>
              ))}
            </ul>
            <h2 className="mt-10 text-2xl">Worship schedule</h2>
            <dl className="mt-3 border-t border-line">{site.services.slice(0, 4).map((s) => <div key={s.name} className="flex flex-wrap justify-between gap-x-4 border-b border-line py-2.5"><dt>{s.name}{s.day && <span className="text-muted">, {s.day}</span>}</dt><dd><Value of={s.time} /></dd></div>)}</dl>
            <h2 className="mt-10 text-2xl">Social media</h2>
            <ul className="mt-3 space-y-2">{Object.entries(social).map(([k, v]) => <li key={k}>{v ? <a className="link" href={v} target="_blank" rel="noreferrer">{k}</a> : <>{k}: <Tbc /></>}</li>)}</ul>
          </div>
          <div>
            <h2 className="mb-6 text-3xl">Write to us</h2>
            <MessageForm
              subject="Message from the SDA Santasi website" submitLabel="Prepare my message" email={contact.email} whatsapp={contact.whatsapp}
              fields={[
                { name: 'name', label: 'Name', required: true, autoComplete: 'name', missing: 'Enter your name' },
                { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
                { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' },
                { name: 'topic', label: 'What is it about?', type: 'select', options: ['Visiting the church', 'Bible study', 'A ministry', 'Baptism', 'Something else'] },
                { name: 'message', label: 'Message', type: 'textarea', required: true, missing: 'Write your message' },
              ]}
              privacy={<p>Your details stay on this screen. For a private matter, please use the <Link className="link" to="/prayer-requests">prayer request page</Link> or speak to the pastor. <Link className="link" to="/privacy">Read our privacy information</Link></p>}
            />
          </div>
        </div>
      </Section>
      <Section tone="mist">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl">Location</h2>
            <p className="mt-2">Map: {contact.mapUrl ? 'the church is marked on Google Maps.' : <Tbc>Exact location to be confirmed</Tbc>}</p>
          </div>
          <a className="btn btn-green" href={contact.mapUrl ?? 'https://www.google.com/maps/search/?api=1&query=Santasi%2C%20Kumasi%2C%20Ghana'} target="_blank" rel="noreferrer">{contact.mapUrl ? 'Open directions' : 'See the Santasi area on Google Maps'}</a>
        </div>
      </Section>
    </>
  )
}
