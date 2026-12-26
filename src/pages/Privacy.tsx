import { useState } from 'react'
import seo from '../data/seo.json'
import { photos, site } from '../data'
import { clearLocalData, usePageMeta } from '../hooks'
import { isApp } from '../utils'
import { EmailLink, PageHeader, PhoneLinks, Section } from '../components/ui'

export default function Privacy() {
  usePageMeta(...(seo['/privacy'] as [string, string]))
  const [cleared, setCleared] = useState(false)
  const h = 'text-3xl'
  return (
    <>
      <PageHeader title="Privacy" intro="This website is built to work without collecting personal information." />
      <Section>
        <div className="max-w-3xl space-y-12 text-lg">
          <section><h2 className={h}>In short</h2>
            <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-gold-500">
              <li>The website has no accounts, no advertising and no visitor tracking.</li>
              <li>The prayer, contact and visitor forms do not send or save what you type.</li>
              <li>Your Bible notes and favourites are kept {isApp ? 'inside this app on your phone' : 'in your own browser'}.</li>
            </ul>
          </section>
          <section><h2 className={h}>What is kept on your device</h2>
            <p className="mt-3">If you use them, your browser stores Bible bookmarks, favourite verses, highlights, notes, reading plans, reading history, reading progress, text size and favourite hymns. The church cannot see them. Anyone who uses the same browser can. They do not move to your other devices.</p>
            <button type="button" className="btn btn-line mt-5" disabled={cleared} onClick={() => { if (window.confirm('Delete all your bookmarks, favourites, highlights, notes, plans and reading history from this browser? This cannot be undone.')) { clearLocalData(); setCleared(true) } }}>{cleared ? 'Everything saved here was deleted' : 'Delete everything saved on this device'}</button>
          </section>
          <section><h2 className={h}>Prayer requests and messages</h2>
            <p className="mt-3">There is no server behind this version of the website. A form only prepares a message on your screen. Nothing is sent until you choose to send it with your own email or messaging app.</p>
          </section>
          <section><h2 className={h}>Other services</h2>
            <p className="mt-3">{isApp
              ? 'The Bible, hymns, pages and church photographs are stored inside this app. A few general photographs load from Unsplash, which receives your internet address when the app asks for a picture.'
              : 'The website is hosted by GitHub Pages, and a few general photographs load from Unsplash. Like any web server, both receive your internet address when your browser asks them for a file.'} Pictures for our videos load from YouTube, which also receives your internet address. The YouTube player itself opens only when you press play. Links to Hymnary.org, Google Maps and other websites open under their own privacy policies.</p>
          </section>
          <section><h2 className={h}>Ghana’s data protection law</h2>
            <p className="mt-3">Ghana’s Data Protection Act, 2012 (Act 843) gives extra protection to information about a person’s religious beliefs and health. Before this website begins to collect prayer requests, visitor details or membership information, the church should obtain clear consent, limit who can read the information and register with the Data Protection Commission as the law requires. <a className="link" href="https://dataprotection.org.gh" target="_blank" rel="noreferrer">Data Protection Commission</a></p>
          </section>
          <section id="contact"><h2 className={h}>Questions about your information</h2>
            <p className="mt-3">Santasi SDA Church respects the privacy of its members, visitors and website users. Personal information that you send to the church will be handled responsibly and only for legitimate church purposes.</p>
            <p className="mt-3">To ask about privacy, or to see or correct your information, please contact:</p>
            <dl className="card mt-4 space-y-3 p-5">
              <div><dt className="text-muted">Privacy contact person</dt><dd><strong className="block font-semibold">{site.privacyContact.name}</strong>{site.privacyContact.role}</dd></div>
              <div><dt className="text-muted">Telephone</dt><dd><PhoneLinks className="link" of={site.privacyContact.phone} /></dd></div>
              <div><dt className="text-muted">Email</dt><dd><EmailLink className="link" email={site.privacyContact.email} /></dd></div>
            </dl>
          </section>
          <section><h2 className={h}>Photographs of people</h2>
            <p className="mt-3">Official photographs should be published only with permission from the people in them. For children, a parent or guardian must agree. Anyone may ask for a photograph to be removed.</p>
          </section>
          <section id="photographs"><h2 className={h}>Photo credits</h2>
            <p className="mt-3">The photographs of our church were taken by Arhin Lens for Santasi Adventist Youth Ministries on 28 September 2024. The general photographs below are used under the <a className="link" href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash License</a>. They do not show our members.</p>
            <ul className="mt-4 border-t border-line text-base">{Object.entries(photos).filter(([, p]) => p.page).map(([id, p]) => <li key={id} className="border-b border-line py-2"><a className="link" href={p.page} target="_blank" rel="noreferrer">{p.alt}</a><span className="text-muted">, {p.by}</span></li>)}</ul>
          </section>
          <section><h2 className={h}>Bible and hymn texts</h2>
            <p className="mt-3">The King James Version, the American Standard Version, Young’s Literal Translation and the Berean Standard Bible are in the public domain. The Asante Twi Contemporary Bible is © 1996, 2020 Biblica, Inc. and is used under the Creative Commons licence CC BY-SA 4.0. Hymn words and sheet music are shown only where they are in the public domain.</p>
          </section>
        </div>
      </Section>
    </>
  )
}
