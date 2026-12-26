import { useId, useRef, useState, type ReactNode } from 'react'
import { cx } from '../utils'
import { CopyButton, gmailUrl, Notice } from './ui'

export interface FormField {
  name: string
  label: string
  type?: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'checkbox'
  required?: boolean
  help?: string
  options?: string[]
  autoComplete?: string
  /** Shown when a required field is empty. Say what to do. */
  missing?: string
}

interface Props {
  fields: FormField[]
  subject: string
  submitLabel: string
  /** Approved contact points from site.json. While these are null the form only prepares text. */
  email: string | null
  whatsapp: string | null
  privacy: ReactNode
}

/**
 * There is no server behind this website, so this form never sends or saves
 * anything. It checks the entries and turns them into a message that the
 * visitor can copy, or open in their own email or WhatsApp app.
 */
export function MessageForm({ fields, subject, submitLabel, email, whatsapp, privacy }: Props) {
  const id = useId()
  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState<string | null>(null)
  const form = useRef<HTMLFormElement>(null)
  const result = useRef<HTMLHeadingElement>(null)

  const check = (f: FormField, v = '') => {
    if (f.required && !v.trim()) return f.missing ?? `Enter ${f.label.toLowerCase()}`
    if (f.type === 'email' && v.trim() && !/^\S+@\S+\.\S+$/.test(v.trim())) return 'Enter an email address in the form name@example.com'
    if (f.type === 'tel' && v.trim() && !/^\+?[\d\s()-]{9,}$/.test(v.trim())) return 'Enter a phone number with at least 9 digits'
    return ''
  }

  const submit = () => {
    const found = Object.fromEntries(fields.map((f) => [f.name, check(f, values[f.name])]).filter(([, e]) => e)) as Record<string, string>
    setErrors(found)
    const first = fields.find((f) => found[f.name])
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus()
      return
    }
    setMessage(fields.filter((f) => values[f.name]?.trim()).map((f) => (f.type === 'checkbox' ? `${f.label}: Yes` : `${f.label}: ${values[f.name].trim()}`)).join('\n'))
    setTimeout(() => result.current?.focus(), 0)
  }

  if (message !== null) {
    const text = encodeURIComponent(message)
    return (
      <div className="card border-t-4 border-t-gold-500 p-6 sm:p-8">
        <h2 ref={result} tabIndex={-1} className="text-3xl outline-none">Your message is ready, but it has not been sent</h2>
        <p className="mt-3">This website cannot send or store messages. {email || whatsapp ? 'Choose how you would like to send it.' : 'You can copy the text and give it to the church in person. A way to send it online will appear here once the church approves one.'}</p>
        <pre className="mt-5 whitespace-pre-wrap break-words rounded-[4px] bg-mist p-4 font-sans">{message}</pre>
        <div className="mt-5 flex flex-wrap gap-3">
          {email && <a className="btn btn-green" href={`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${text}`}>Open my email app</a>}
          {email && <a className="btn btn-line" href={gmailUrl(email, subject, message)} target="_blank" rel="noreferrer">Open Gmail on the web</a>}
          {whatsapp && <a className="btn btn-green" href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${text}`} target="_blank" rel="noreferrer">Open in WhatsApp</a>}
          <CopyButton text={message} label="Copy message" className="btn btn-line" />
          <button type="button" className="btn btn-line" onClick={() => setMessage(null)}>Edit message</button>
          <button type="button" className="btn btn-line" onClick={() => { setValues({}); setMessage(null) }}>Clear everything</button>
        </div>
      </div>
    )
  }

  return (
    <form ref={form} noValidate autoComplete="on" className="card p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <Notice title="Demonstration form" className="mb-6">Nothing you type here is sent or saved. The form prepares a message for you to copy or send yourself.</Notice>
      {Object.keys(errors).some((k) => errors[k]) && <p role="alert" className="mb-5 font-semibold text-[#a3271c]">Please check the highlighted {Object.values(errors).filter(Boolean).length === 1 ? 'field' : 'fields'}.</p>}
      <div className="space-y-5">
        {fields.map((f) => {
          const fid = `${id}-${f.name}`
          const err = errors[f.name]
          const describedBy = [f.help && `${fid}-help`, err && `${fid}-error`].filter(Boolean).join(' ') || undefined
          const common = {
            id: fid, name: f.name, 'aria-invalid': err ? true : undefined, 'aria-describedby': describedBy, 'aria-required': f.required,
          }
          const set = (v: string) => {
            setValues((p) => ({ ...p, [f.name]: v }))
            // Re-check while typing, not on blur, so the page never shifts under a tap on the button.
            if (errors[f.name]) setErrors((p) => ({ ...p, [f.name]: check(f, v) }))
          }
          const error = err && <p id={`${fid}-error`} className="mt-1.5 font-semibold text-[#a3271c]">{err}</p>
          if (f.type === 'checkbox')
            return (
              <div key={f.name}>
                <label htmlFor={fid} className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
                  <input {...common} type="checkbox" className={cx('mt-0.5 size-6 shrink-0 accent-forest-700', err && 'outline-2 outline-[#a3271c]')} checked={values[f.name] === 'yes'} onChange={(e) => set(e.target.checked ? 'yes' : '')} />
                  <span>{f.label}</span>
                </label>
                {error}
              </div>
            )
          return (
            <div key={f.name}>
              <label htmlFor={fid} className="mb-1.5 block font-semibold">{f.label}{!f.required && <span className="font-normal text-muted"> (optional)</span>}</label>
              {f.help && <p id={`${fid}-help`} className="mb-1.5 text-muted">{f.help}</p>}
              {f.type === 'textarea' ? <textarea {...common} rows={6} className="field" value={values[f.name] ?? ''} onChange={(e) => set(e.target.value)} />
                : f.type === 'select' ? <select {...common} className="field" value={values[f.name] ?? ''} onChange={(e) => set(e.target.value)}><option value="">Choose one</option>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>
                : <input {...common} type={f.type ?? 'text'} autoComplete={f.autoComplete} className="field" value={values[f.name] ?? ''} onChange={(e) => set(e.target.value)} />}
              {error}
            </div>
          )
        })}
      </div>
      <div className="mt-6 border-t border-line pt-5 text-base text-muted">{privacy}</div>
      <button className="btn btn-green mt-6 w-full sm:w-auto">{submitLabel}</button>
    </form>
  )
}
