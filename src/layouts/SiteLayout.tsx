import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Mail, MapPin, Menu, Phone, Search, X } from 'lucide-react'
import { extraPages, navigation, officialLinks, site, socialLinks } from '../data'
import { useCollection } from '../hooks'
import { cx } from '../utils'
import { CompactLogo, Logo } from '../components/Logo'
import { EmailLink, PhoneLinks, Loading, Tbc, Value } from '../components/ui'
import { Weave } from '../components/Weave'

/** Starts each new page at the top, or at the section named in the address. Moves screen readers along too. */
function RouteFocus() {
  const { pathname, hash } = useLocation()
  const action = useNavigationType()
  const first = useRef(true)
  useEffect(() => {
    if (hash) {
      // The page's code may still be loading, so keep looking for a moment.
      const id = decodeURIComponent(hash.slice(1))
      let tries = 0
      const t = setInterval(() => {
        const el = document.getElementById(id)
        if (el || ++tries > 60) clearInterval(t)
        el?.scrollIntoView()
      }, 50)
      return () => clearInterval(t)
    }
    if (first.current) {
      first.current = false
      return
    }
    if (action !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname, hash, action])
  return null
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cx(
    'flex min-h-12 items-center border-b-4 px-2.5 text-[1.03rem] font-semibold xl:px-3',
    isActive ? 'border-gold-400 text-white' : 'border-transparent text-forest-100 hover:border-forest-600 hover:text-white',
  )

function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      {site.isPreview && (
        <aside aria-label="Preview notice" className="bg-gold-100 text-center text-base text-gold-700">
          <p className="wrap py-1.5">
            Preview: church details marked <Tbc /> are waiting for approval.
          </p>
        </aside>
      )}
      <header className="sticky top-0 z-40 border-b border-line bg-white nav:static">
        <div className="wrap flex items-center gap-2 py-2.5 nav:py-3">
          <Link to="/" className="mr-auto" aria-label={`${site.shortName}, home`}>
            <span className="nav:hidden"><CompactLogo /></span>
            <Logo className="hidden h-26 nav:block" />
          </Link>
          <Link to="/search" className="icon-btn" aria-label="Search this website"><Search className="size-6" /></Link>
          {extraPages.map((n) => <Link key={n.to} to={n.to} className="link hidden min-h-11 items-center nav:mx-3 nav:inline-flex">{n.label}</Link>)}
          <Link to="/visit" className="btn btn-gold hidden sm:inline-flex">Visit Our Church</Link>
          <button ref={button} type="button" className="icon-btn nav:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
            {open ? <X className="size-7" /> : <Menu className="size-7" />}
          </button>
        </div>
        {open && (
          <nav id="mobile-menu" aria-label="Main menu" className="on-dark absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-forest-900 pb-24 text-white nav:hidden">
            <div className="h-4"><Weave scale={0.28} direction="across" /></div>
            <ul className="wrap grid py-3 sm:grid-cols-2 sm:gap-x-8">
              {[...navigation, ...extraPages].map((n) => (
                <li key={n.to} className="border-b border-forest-700">
                  <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => cx('flex min-h-13 items-center text-xl font-semibold', isActive ? 'text-gold-300' : 'text-white')}>
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="wrap pt-3"><Link to="/visit" className="btn btn-gold w-full text-lg">Visit Our Church</Link></div>
          </nav>
        )}
      </header>
      <nav aria-label="Main menu" className="on-dark sticky top-0 z-30 hidden bg-forest-900 nav:block">
        <ul className="wrap -mx-2.5 flex justify-between xl:mx-auto xl:px-5">
          {navigation.map((n) => (
            <li key={n.to}><NavLink to={n.to} end={n.to === '/'} className={linkClass}>{n.label}</NavLink></li>
          ))}
        </ul>
      </nav>
    </>
  )
}

function Footer() {
  const ministries = useCollection('ministries')
  const { contact } = site
  const line = 'inline-flex min-h-9 items-center text-forest-100 underline-offset-4 hover:text-white hover:underline'
  return (
    <footer className="on-dark bg-forest-950 text-forest-100">
      <div className="h-5"><Weave scale={0.36} direction="across" /></div>
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.1fr_1.2fr]">
        <div>
          <Logo light className="h-44" />
          <p className="mt-5 max-w-xs">{site.description}</p>
          <p className="mt-4 font-serif text-lg italic text-gold-300">{site.slogan}</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="text-xl text-white">Explore</h2>
          <ul className="mt-3">
            {[...navigation.slice(1, 11), { to: '/visit', label: 'Visit Our Church' }, ...extraPages].map((n) => (
              <li key={n.to}><Link className={line} to={n.to}>{n.label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Ministries">
          <h2 className="text-xl text-white">Ministries</h2>
          <ul className="mt-3">
            {ministries.map((m) => <li key={m.id}><Link className={line} to={`/ministries/${m.slug}`}>{m.name}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2 className="text-xl text-white">Contact</h2>
          <ul className="mt-4 space-y-3">
            <li className="flex gap-3"><MapPin className="mt-1 size-5 shrink-0 text-gold-300" aria-hidden="true" /><span>{site.locality}<br />{contact.address ?? <>Address: <Tbc dark /></>}{contact.digitalAddress && <><br />GPS: {contact.digitalAddress}</>}</span></li>
            <li className="flex gap-3"><Phone className="mt-1 size-5 shrink-0 text-gold-300" aria-hidden="true" /><span>Phone: <Value of={contact.phone && <PhoneLinks />} dark /></span></li>
            <li className="flex gap-3"><Mail className="mt-1 size-5 shrink-0 text-gold-300" aria-hidden="true" /><span>Email: <Value of={contact.email && <EmailLink email={contact.email} />} dark /></span></li>
          </ul>
          <h2 className="mt-8 text-xl text-white">Follow us</h2>
          <ul className="mt-3 space-y-1.5">
            {socialLinks.map(([name, url]) => (
              <li key={name}><a className={line} href={url} target="_blank" rel="noreferrer">{name}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-forest-800">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-5">
          <p>© {new Date().getFullYear()} {site.name}</p>
          <ul className="flex flex-wrap gap-x-6">
            <li><Link className={line} to="/privacy">Privacy</Link></li>
            <li><Link className={line} to="/privacy#photographs">Photo credits</Link></li>
            <li><a className={line} href={officialLinks.adventist} target="_blank" rel="noreferrer">World church website</a></li>
            <li><Link className={line} to="/admin">Dashboard demo</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

export default function SiteLayout() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-white focus:px-4 focus:py-3 focus:font-semibold">Skip to content</a>
      <RouteFocus />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<Loading />}><Outlet /></Suspense>
      </main>
      <Footer />
    </>
  )
}
