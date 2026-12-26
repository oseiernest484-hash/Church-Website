import { Link } from 'react-router-dom'
import seo from '../data/seo.json'
import { site } from '../data'
import { usePageMeta } from '../hooks'
import { chapterPath } from '../services/bible'
import { MessageForm } from '../components/MessageForm'
import { PageHeader, PhoneLinks, Section, Value } from '../components/ui'

export default function PrayerRequests() {
  usePageMeta(...(seo['/prayer-requests'] as [string, string]))
  return (
    <>
      <PageHeader title="Prayer Requests" intro="You do not have to carry it alone. Tell us how we can pray with you." photo="kneeling" />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[7fr_4fr] lg:gap-16">
          <MessageForm
            subject="Prayer request" submitLabel="Prepare my request" email={site.contact.prayerEmail} whatsapp={null}
            fields={[
              { name: 'name', label: 'Name', autoComplete: 'name' },
              { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', help: 'Only if you would like a reply.' },
              { name: 'request', label: 'Prayer request', type: 'textarea', required: true, missing: 'Write your prayer request', help: 'If you mention someone else, leave out their full name and private details.' },
              { name: 'permission', label: 'I give permission for this request to be shared with the designated prayer team', type: 'checkbox', required: true, missing: 'Tick this box so that the prayer team may read your request' },
            ]}
            privacy={<p>Your request stays on this screen. This website does not send it, save it in your browser or publish it. When a secure service is added, only the designated prayer team will be able to read requests. <Link className="link" to="/privacy">Read our privacy information</Link></p>}
          />
          <aside className="space-y-8">
            <div className="on-dark rounded-[6px] bg-forest-900 p-7 text-white">
              <blockquote className="scripture text-2xl !leading-snug">Casting all your care upon him; for he careth for you.</blockquote>
              <p className="mt-3"><Link className="font-semibold underline decoration-gold-400 decoration-2 underline-offset-4" to={chapterPath('1-peter', 5, 7)}>1 Peter 5:7</Link> (KJV)</p>
            </div>
            <div>
              <h2 className="text-2xl">Pray with us in person</h2>
              <dl className="mt-3 space-y-3">
                <div><dt className="text-muted">Midweek Prayers</dt><dd>Every Wednesday, <Value of={site.services.find((s) => s.name === 'Midweek Prayers')?.time} /></dd></div>
                <div><dt className="text-muted">Call the church</dt><dd><Value of={site.contact.phone && <PhoneLinks className="link" />} /></dd></div>
              </dl>
            </div>
            <div>
              <h2 className="text-2xl">If you are in danger</h2>
              <p className="mt-2">Do not wait for a reply from the church. In Ghana, call <a className="link" href="tel:112">112</a> for the emergency services.</p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  )
}
