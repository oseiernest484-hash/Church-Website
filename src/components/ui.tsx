import { site } from '../data'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy, Download, Info, Search, Share2, X } from 'lucide-react'
import { asset, cx } from '../utils'
import { Photo, PhotoCredit } from './Photo'
import { Weave } from './Weave'

/** Shown wherever the church has not yet confirmed a fact. */
export function Tbc({ children = 'To be confirmed', dark }: { children?: ReactNode; dark?: boolean }) {
  return (
    <span className={cx('inline-block rounded-[3px] border border-dashed px-1.5 text-[0.95em]', dark ? 'border-gold-300 text-gold-300' : 'border-gold-500 bg-gold-100 text-gold-700')}>
      {children}
    </span>
  )
}

/** Shows a real value, or the placeholder if it is still null in site.json. */
export const Value = ({ of, dark }: { of: ReactNode | null | undefined; dark?: boolean }) => (of ? <>{of}</> : <Tbc dark={dark} />)

export const SampleTag = ({ show = true }: { show?: boolean }) =>
  show ? <span className="inline-block rounded-[3px] bg-gold-100 px-2 text-[0.95rem] font-semibold text-gold-700">Sample</span> : null

export function Notice({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx('flex gap-3 rounded-[6px] border-l-4 border-gold-500 bg-gold-100 p-4 text-charcoal', className)}>
      <Info className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden="true" />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        <div className="prose-church">{children}</div>
      </div>
    </div>
  )
}

export function Section({ children, tone = 'white', className, id, labelledBy }: { children: ReactNode; tone?: 'white' | 'mist' | 'green'; className?: string; id?: string; labelledBy?: string }) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cx('py-14 sm:py-20', tone === 'mist' && 'bg-mist', tone === 'green' && 'on-dark bg-forest-900 text-white', className)}
    >
      <div className="wrap">{children}</div>
    </section>
  )
}

export function Heading({ id, title, intro, action, light }: { id?: string; title: ReactNode; intro?: ReactNode; action?: { to: string; label: string }; light?: boolean }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl">
        <h2 id={id} className={cx('text-3xl sm:text-[2.4rem]', light && 'text-white')}>{title}</h2>
        {intro && <p className={cx('mt-2.5', light ? 'text-forest-200' : 'text-muted')}>{intro}</p>}
      </div>
      {action && (
        <Link to={action.to} className={light ? 'btn btn-line-light' : 'btn btn-line'}>{action.label}</Link>
      )}
    </div>
  )
}

/** The green header used on inner pages, with a woven seam beside the photograph. */
export function PageHeader({ title, intro, photo, compact, children }: { title: string; intro?: ReactNode; photo?: string; /** Leaves the photograph out on phones, so that search comes first. */ compact?: boolean; children?: ReactNode }) {
  return (
    <div className="on-dark relative bg-forest-900 text-white">
      <div className={cx('wrap', photo && 'lg:min-h-[19rem]')}>
        <div className={cx('py-10 sm:py-14', photo && 'lg:max-w-[52%] lg:pr-12')}>
          <h1 className="text-4xl text-white sm:text-5xl">{title}</h1>
          {intro && <p className="mt-4 max-w-xl text-lg text-forest-100">{intro}</p>}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>
      {photo ? (
        <>
          <div className={cx('relative h-52 sm:h-64 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[42%]', compact && 'max-lg:hidden')}>
            <Photo id={photo} eager sizes="(min-width: 64rem) 42vw, 100vw" alt="" className="absolute inset-0 size-full" />
            <PhotoCredit id={photo} className="absolute bottom-0 right-0 max-w-full bg-forest-950/85 px-2 py-0.5 text-white" />
          </div>
          <div className="absolute inset-y-0 right-[42%] hidden w-7 lg:block"><Weave scale={0.5} /></div>
          <div className="h-5 lg:hidden"><Weave scale={0.36} direction="across" /></div>
        </>
      ) : (
        <div className="h-5"><Weave scale={0.36} direction="across" /></div>
      )}
    </div>
  )
}

export function SearchField({ value, onChange, label, placeholder, onSubmit }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string; onSubmit?: () => void }) {
  const id = useId()
  const ref = useRef<HTMLInputElement>(null)
  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault()
        ref.current?.blur()
        onSubmit?.()
      }}
    >
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      <Search className="pointer-events-none absolute bottom-3.5 left-3.5 size-5 text-muted" aria-hidden="true" />
      <input ref={ref} id={id} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="field pl-11 pr-12 text-charcoal" />
      {value && (
        <button type="button" onClick={() => { onChange(''); ref.current?.focus() }} className="absolute bottom-0.5 right-0.5 inline-flex size-11 items-center justify-center text-muted hover:text-charcoal" aria-label="Clear search">
          <X className="size-5" />
        </button>
      )}
    </form>
  )
}

export function SelectField({ label, value, onChange, options, className }: { label: string; value: string; onChange: (v: string) => void; options: (string | { value: string; label: string })[]; className?: string }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field pr-8 text-charcoal">
        {options.map((o) => {
          const x = typeof o === 'string' ? { value: o, label: o } : o
          return <option key={x.value} value={x.value}>{x.label}</option>
        })}
      </select>
    </div>
  )
}

export function EmptyState({ title, children, onReset, resetLabel = 'Clear search and filters' }: { title: string; children?: ReactNode; onReset?: () => void; resetLabel?: string }) {
  return (
    <div className="rounded-[6px] border border-dashed border-forest-200 bg-forest-50 px-6 py-12 text-center">
      <h2 className="text-2xl">{title}</h2>
      {children && <div className="mx-auto mt-2 max-w-lg text-muted">{children}</div>}
      {onReset && <button type="button" onClick={onReset} className="btn btn-line mt-5">{resetLabel}</button>}
    </div>
  )
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="wrap flex min-h-[40vh] flex-col items-center justify-center gap-4 py-16" role="status">
      <div className="h-3 w-40 overflow-hidden rounded-full"><Weave scale={0.3} direction="across" /></div>
      <p className="text-muted">{label}</p>
    </div>
  )
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.append(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

export function CopyButton({ text, label = 'Copy', className = 'btn btn-line btn-small' }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle')
  useEffect(() => {
    if (state === 'idle') return
    const t = setTimeout(() => setState('idle'), 2500)
    return () => clearTimeout(t)
  }, [state])
  return (
    <button type="button" className={className} onClick={async () => setState((await copyText(text)) ? 'done' : 'failed')}>
      {state === 'done' ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      <span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Could not copy' : label}</span>
    </button>
  )
}

/** Opens the phone's own share sheet. On browsers without one it copies the text and link. */
export function ShareButton({ title, text, url, className = 'btn btn-line btn-small', label = 'Share' }: { title: string; text?: string; url: string; className?: string; label?: string }) {
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!message) return
    const t = setTimeout(() => setMessage(''), 2500)
    return () => clearTimeout(t)
  }, [message])
  const share = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    setMessage((await copyText([text ?? title, url].join('\n'))) ? 'Link copied' : 'Could not share')
  }
  return (
    <button type="button" className={className} onClick={share}>
      <Share2 className="size-4" aria-hidden="true" />
      <span aria-live="polite">{message || label}</span>
    </button>
  )
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link to={to} className="link inline-flex min-h-11 items-center">{children}</Link>
}

export const ResultCount = ({ children }: { children: ReactNode }) => <p className="text-muted" aria-live="polite">{children}</p>

/** Saves a file from /public. The Android app needs its own way to do this. */
export function DownloadLink({ file, name, children, className = 'btn btn-line btn-small' }: { file: string; name: string; children: ReactNode; className?: string }) {
  const mime = file.endsWith('.pdf') ? 'application/pdf' : 'audio/mpeg'
  const app = window.SantasiApp
  if (app?.saveAsset) return <button type="button" className={className} onClick={() => app.saveAsset?.(file, name, mime)}><Download className="size-4" aria-hidden="true" />{children}</button>
  return <a className={className} href={asset(file)} download={name}><Download className="size-4" aria-hidden="true" />{children}</a>
}

/** Phone numbers from site.json, separated by "/". Each one can be tapped to call. */
export function PhoneLinks({ className, of = site.contact.phone }: { className?: string; of?: string | null }) {
  const numbers = of?.split('/').map((n) => n.trim()).filter(Boolean) ?? []
  if (!numbers.length) return null
  return <>{numbers.map((n, i) => <span key={n}>{i > 0 && ' or '}<a className={cx('whitespace-nowrap', className)} href={`tel:${n.replace(/\D/g, '').replace(/^0/, '+233')}`}>{n}</a></span>)}</>
}

export const gmailUrl = (to: string, subject = '', body = '') =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

/**
 * An email address. A plain mailto link does nothing when no email app is set
 * up on the phone or computer, so this offers other ways as well.
 */
export function EmailLink({ email, className }: { email: string; className?: string }) {
  const box = useRef<HTMLDialogElement>(null)
  const id = useId()
  const [open, setOpen] = useState(false)
  const close = () => box.current?.close()
  useEffect(() => {
    if (open) box.current?.showModal()
  }, [open])
  return (
    <>
      <a className={className} href={`mailto:${email}`} onClick={(e) => { e.preventDefault(); setOpen(true) }}>{email}</a>
      {open && <dialog ref={box} onClose={() => setOpen(false)} aria-labelledby={id} onClick={(e) => e.target === box.current && close()} className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-[6px] bg-white p-0 text-base text-charcoal backdrop:bg-black/60">
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id={id} className="text-2xl text-forest-900">Email the church</h2>
            <button type="button" onClick={close} aria-label="Close" className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center rounded-[4px] hover:bg-forest-50"><X className="size-6" aria-hidden="true" /></button>
          </div>
          <p className="mt-1 break-words font-semibold">{email}</p>
          <div className="mt-5 grid gap-3">
            <a className="btn btn-green" href={`mailto:${email}`}>Open my email app</a>
            <a className="btn btn-line" href={gmailUrl(email)} target="_blank" rel="noreferrer">Open Gmail on the web</a>
            <CopyButton text={email} label="Copy the address" className="btn btn-line" />
          </div>
          <p className="mt-4 text-muted">If nothing opens, copy the address and paste it into a new email.</p>
        </div>
      </dialog>}
    </>
  )
}
