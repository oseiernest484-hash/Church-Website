import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Archive, Download, Eye, Pencil, Plus, RotateCcw, Send, Undo2, X } from 'lucide-react'
import { photos } from '../../data'
import { useAllRecords } from '../../hooks'
import { repository } from '../../services/repository'
import type { Choral, ChurchEvent, Collections, CollectionName, GalleryImage, Media, Ministry, NewsArticle, Sermon, Status } from '../../types'
import { cx, matches, plural } from '../../utils'
import { saveTextFile } from '../../utils/android'
import { formatDate, toISO } from '../../utils/dates'
import { ChoralCard, EventRow, MinistryCard, NewsCard, SermonCard } from '../../components/cards'
import { Photo } from '../../components/Photo'
import { EmptyState, ResultCount, SearchField, SelectField } from '../../components/ui'
import { collections, type AdminCollection, type AdminField } from './config'

type Row = Record<string, unknown> & { id: string; slug: string; status: Status; isSample?: boolean }

const statusStyle: Record<Status, string> = { published: 'bg-forest-100 text-forest-800', draft: 'bg-gold-100 text-gold-700', archived: 'bg-line text-charcoal' }
export const StatusTag = ({ status }: { status: Status }) => <span className={cx('inline-block rounded-[3px] px-2 text-base font-semibold capitalize', statusStyle[status])}>{status}</span>

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled'

export const downloadJson = (name: string, data: unknown) => saveTextFile(name, 'application/json', JSON.stringify(data, null, 2))

function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.close() }, [])
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className={cx('m-auto max-h-[calc(100dvh-1.500rem)] w-[calc(100%-1.500rem)] rounded-[6px] p-0 text-charcoal', wide ? 'max-w-3xl' : 'max-w-xl')}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-white px-5 py-3"><h2 className="text-2xl">{title}</h2><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X className="size-6" /></button></div>
      <div className="p-5 sm:p-6">{children}</div>
    </dialog>
  )
}

function Preview({ name, row }: { name: CollectionName; row: Row }) {
  const r = row as unknown
  // Links are switched off so that a draft cannot lead to a page that does not exist yet.
  return (
    <div inert className="mx-auto max-w-md">
      {name === 'ministries' && <MinistryCard ministry={r as Ministry} />}
      {name === 'sermons' && <SermonCard sermon={r as Sermon} />}
      {name === 'chorals' && <ChoralCard choral={r as Choral} />}
      {name === 'events' && <EventRow event={r as ChurchEvent} />}
      {name === 'news' && <NewsCard article={r as NewsArticle} />}
      {name === 'gallery' && <figure><Photo id={(r as GalleryImage).photo} className="aspect-[4/3] w-full rounded-[6px]" /><figcaption className="mt-2">{(r as GalleryImage).caption}<span className="block text-muted">{(r as GalleryImage).category}</span></figcaption></figure>}
    </div>
  )
}

function FieldInput({ field, value, onChange, error }: { field: AdminField; value: unknown; onChange: (v: unknown) => void; error?: string }) {
  const id = `f-${field.name}`
  const describedBy = [field.help && `${id}-help`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  const common = { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, className: 'field' }
  const m = (value ?? { type: 'none' }) as Media
  let input
  if (field.type === 'checkbox') return <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-6 accent-forest-700" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{field.label}</label>
  if (field.type === 'textarea') input = <textarea {...common} rows={4} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
  else if (field.type === 'lines') input = <textarea {...common} rows={5} value={(value as string[] | undefined)?.join('\n') ?? ''} onChange={(e) => onChange(e.target.value.split('\n'))} />
  else if (field.type === 'select') input = <select {...common} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}><option value="">Choose one</option>{field.options?.map((o) => <option key={o}>{o}</option>)}</select>
  else if (field.type === 'photo') input = (
    <div className="flex items-center gap-4"><Photo key={String(value)} id={String(value)} alt="" sizes="6rem" className="size-20 shrink-0 rounded-[4px]" /><select {...common} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}>{field.options?.map((o) => <option key={o} value={o}>{photos[o].alt}</option>)}</select></div>
  )
  else if (field.type === 'media') input = (
    <div className="grid gap-2 sm:grid-cols-[12rem_1fr]">
      <select {...common} aria-label="Type of recording" value={m.type} onChange={(e) => { const t = e.target.value; onChange(t === 'youtube' ? { type: t, videoId: '' } : t === 'none' ? { type: t } : { type: t, src: '' }) }}>
        <option value="none">No recording yet</option><option value="youtube">YouTube video</option><option value="video">Video file</option><option value="audio">Audio file</option>
      </select>
      {m.type === 'youtube' && <input className="field" aria-label="YouTube video ID" placeholder="The code after v= in the link" value={m.videoId} onChange={(e) => onChange({ type: 'youtube', videoId: e.target.value.trim() })} />}
      {(m.type === 'video' || m.type === 'audio') && <input className="field" aria-label="File path" placeholder={`media/my-file.${m.type === 'video' ? 'mp4' : 'mp3'}`} value={m.src} onChange={(e) => onChange({ ...m, src: e.target.value.trim() })} />}
    </div>
  )
  else input = <input {...common} type={field.type} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{field.label}{!field.required && <span className="font-normal text-muted"> (optional)</span>}</label>
      {field.help && <p id={`${id}-help`} className="mb-1.5 text-base text-muted">{field.help}</p>}
      {input}
      {error && <p id={`${id}-err`} className="mt-1 font-semibold text-[#a3271c]">{error}</p>}
    </div>
  )
}

function Editor({ config, row, onSave, onClose }: { config: AdminCollection; row: Row; onSave: (r: Row) => void; onClose: () => void }) {
  const isNew = !row.id
  const [draft, setDraft] = useState<Row>(row)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [preview, setPreview] = useState(false)
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const found: Record<string, string> = {}
    config.fields.forEach((f) => {
      const v = draft[f.name]
      if (f.required && (Array.isArray(v) ? !v.some((x) => x.trim()) : !String(v ?? '').trim())) found[f.name] = `Enter the ${f.label.toLowerCase()}`
    })
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return document.getElementById(`f-${first}`)?.focus()
    const clean = { ...draft }
    config.fields.forEach((f) => {
      const v = clean[f.name]
      if (f.type === 'lines') clean[f.name] = ((v as string[]) ?? []).map((x) => x.trim()).filter(Boolean)
      else if (!f.required && typeof v === 'string' && !v.trim()) clean[f.name] = null
    })
    onSave(clean)
  }
  return (
    <Modal wide title={isNew ? `Add ${config.singular}` : `Edit ${config.singular}`} onClose={onClose}>
      <form noValidate onSubmit={submit} className="space-y-5">
        {config.fields.map((f) => <FieldInput key={f.name} field={f} value={draft[f.name]} error={errors[f.name]} onChange={(v) => { setDraft((p) => ({ ...p, [f.name]: v })); setErrors((p) => ({ ...p, [f.name]: '' })) }} />)}
        {preview && <div className="rounded-[6px] border border-dashed border-forest-200 p-5"><p className="mb-4 font-semibold">Preview</p><Preview name={config.name} row={draft} /></div>}
        <div className="flex flex-wrap gap-3 border-t border-line pt-5">
          <button className="btn btn-green">{isNew ? 'Save as draft' : 'Save changes'}</button>
          <button type="button" className="btn btn-line" aria-pressed={preview} onClick={() => setPreview((p) => !p)}><Eye className="size-5" aria-hidden="true" />{preview ? 'Hide preview' : 'Preview'}</button>
          <button type="button" className="btn btn-line" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Modal>
  )
}

export function CollectionManager({ name }: { name: CollectionName }) {
  const config = collections[name]
  const rows = useAllRecords(name) as unknown as Row[]
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('All')
  const [editing, setEditing] = useState<Row | null>(null)
  const [previewing, setPreviewing] = useState<Row | null>(null)
  const [message, setMessage] = useState('')

  const save = (next: Row[]) => repository.save(name, next as unknown as Collections[typeof name][])
  const setRowStatus = (row: Row, s: Status, text: string) => {
    void save(rows.map((r) => (r.id === row.id ? { ...r, status: s } : r)))
    setMessage(`“${row[config.titleField]}” ${text}`)
  }
  const list = useMemo(() => rows.filter((r) =>
    (status === 'all' || r.status === status) && (category === 'All' || r[config.categoryField ?? ''] === category) &&
    matches(q, ...config.fields.filter((f) => ['text', 'textarea', 'select'].includes(f.type)).map((f) => r[f.name] as string))), [rows, status, category, q, config])

  const blank = (): Row => ({
    id: '', slug: '', status: 'draft', photo: 'choirBand', icon: 'Users', media: { type: 'none' }, date: toISO(new Date()), activities: [], body: [], leader: null, contact: null, meets: null, announcement: null,
    speaker: null, composer: null, duration: null, startTime: null, endTime: null, venue: null, details: '',
  })
  const onSave = (r: Row) => {
    if (r.id) {
      void save(rows.map((x) => (x.id === r.id ? r : x)))
      setMessage(`“${r[config.titleField]}” was saved`)
    } else {
      const base = slugify(String(r[config.titleField]))
      let slug = base
      for (let n = 2; rows.some((x) => x.slug === slug); n++) slug = `${base}-${n}`
      const allowed = new Set(['id', 'slug', 'status', ...(name === 'ministries' ? ['icon'] : []), ...config.fields.map((f) => f.name)])
      const record = Object.fromEntries(Object.entries({ ...r, id: `${name}-${Date.now()}`, slug }).filter(([k]) => allowed.has(k))) as Row
      void save([record, ...rows])
      setMessage(`“${r[config.titleField]}” was saved as a draft. Publish it to show it on the website`)
    }
    setEditing(null)
  }
  const reset = () => { setQ(''); setStatus('all'); setCategory('All') }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">{config.title}</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-line" onClick={() => downloadJson(config.file, rows)}><Download className="size-5" aria-hidden="true" />Download {config.file}</button>
          <button type="button" className="btn btn-green" onClick={() => setEditing(blank())}><Plus className="size-5" aria-hidden="true" />Add {config.singular}</button>
        </div>
      </div>
      <div className={cx('mt-6 grid gap-4', config.categoryField ? 'sm:grid-cols-[2fr_1fr_1fr]' : 'sm:grid-cols-[2fr_1fr]')}>
        <SearchField value={q} onChange={setQ} label={`Search ${config.title.toLowerCase()}`} />
        {config.categoryField && <SelectField label="Category" value={category} onChange={setCategory} options={['All', ...(config.fields.find((f) => f.name === config.categoryField)?.options ?? [])]} />}
        <SelectField label="Status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'All' }, { value: 'published', label: 'Published' }, { value: 'draft', label: 'Draft' }, { value: 'archived', label: 'Archived' }]} />
      </div>
      <p role="status" className={cx('mt-4 min-h-7 font-semibold text-forest-700')}>{message && `${message}.`}</p>
      <ResultCount>{plural(list.length, 'record')}</ResultCount>
      {list.length ? (
        <ul className="mt-3 border-t border-line">
          {list.map((r) => {
            const t = String(r[config.titleField])
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line py-4">
                <Photo id={String(r.photo)} alt="" sizes="6rem" className="size-16 shrink-0 rounded-[4px]" />
                <div className="min-w-0 flex-1 basis-56">
                  <h2 className="font-sans text-lg font-semibold leading-snug text-charcoal">{t}</h2>
                  <p className="text-muted">{[config.categoryField && r[config.categoryField], r.date && formatDate(String(r.date))].filter(Boolean).join(', ')}</p>
                  <p className="mt-1"><StatusTag status={r.status} /></p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn btn-line btn-small" onClick={() => setEditing(r)} aria-label={`Edit ${t}`}><Pencil className="size-4" aria-hidden="true" />Edit</button>
                  <button type="button" className="btn btn-line btn-small" onClick={() => setPreviewing(r)} aria-label={`Preview ${t}`}><Eye className="size-4" aria-hidden="true" />Preview</button>
                  {r.status === 'published'
                    ? <button type="button" className="btn btn-line btn-small" onClick={() => setRowStatus(r, 'draft', 'was unpublished')} aria-label={`Unpublish ${t}`}><Undo2 className="size-4" aria-hidden="true" />Unpublish</button>
                    : <button type="button" className="btn btn-green btn-small" onClick={() => setRowStatus(r, 'published', 'was published for this visit')} aria-label={`Publish ${t}`}><Send className="size-4" aria-hidden="true" />Publish</button>}
                  {r.status === 'archived'
                    ? <button type="button" className="btn btn-line btn-small" onClick={() => setRowStatus(r, 'draft', 'was restored as a draft')} aria-label={`Restore ${t}`}><RotateCcw className="size-4" aria-hidden="true" />Restore</button>
                    : <button type="button" className="btn btn-line btn-small" onClick={() => setRowStatus(r, 'archived', 'was archived')} aria-label={`Archive ${t}`}><Archive className="size-4" aria-hidden="true" />Archive</button>}
                </div>
              </li>
            )
          })}
        </ul>
      ) : <div className="mt-4"><EmptyState title="No records match" onReset={reset} /></div>}
      {config.path && <p className="mt-6"><Link className="link" to={config.path}>See this section on the website</Link> <span className="text-muted">(your changes stay visible until you reload the page)</span></p>}
      {editing && <Editor config={config} row={editing} onSave={onSave} onClose={() => setEditing(null)} />}
      {previewing && <Modal title="Preview" onClose={() => setPreviewing(null)}><Preview name={name} row={previewing} /></Modal>}
    </div>
  )
}
