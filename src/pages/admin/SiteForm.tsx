import { useState } from 'react'
import { Download } from 'lucide-react'
import { site } from '../../data'
import { CopyButton, Notice } from '../../components/ui'
import { downloadJson } from './CollectionManager'

type Json = Record<string, unknown>
export interface SiteField { path: string; label: string; long?: boolean; toggle?: boolean }

const read = (o: unknown, path: string) => path.split('.').reduce<unknown>((v, k) => (v as Json | undefined)?.[k], o)
function write(o: Json, path: string, value: unknown): Json {
  const copy = structuredClone(o)
  const keys = path.split('.')
  let at = copy as Json
  keys.slice(0, -1).forEach((k) => { at = at[k] as Json })
  at[keys[keys.length - 1]] = value
  return copy
}

/** Edits stay together while someone moves between the information sections. */
let draft: Json = structuredClone(site) as unknown as Json

/** Prepares an updated site.json. This is the one file that holds every church detail. */
export function SiteForm({ title, intro, groups }: { title: string; intro: string; groups: { title: string; fields: SiteField[] }[] }) {
  const [value, setValue] = useState<Json>(draft)
  const set = (path: string, v: unknown) => { draft = write(value, path, v); setValue(draft) }
  const changed = JSON.stringify(value) !== JSON.stringify(site)
  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl">{title}</h1>
      <p className="mt-2 text-lg text-muted">{intro}</p>
      <form className="mt-8 space-y-10" onSubmit={(e) => e.preventDefault()}>
        {groups.map((g) => (
          <fieldset key={g.title}>
            <legend className="mb-4 font-serif text-2xl font-bold text-forest-900">{g.title}</legend>
            <div className="space-y-4">
              {g.fields.map((f) => {
                const id = `s-${f.path}`
                const v = read(value, f.path)
                if (f.toggle) return <label key={f.path} className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-6 accent-forest-700" checked={!!v} onChange={(e) => set(f.path, e.target.checked)} />{f.label}</label>
                const props = { id, className: 'field', value: String(v ?? ''), placeholder: 'Not confirmed yet', onChange: (e: { target: { value: string } }) => set(f.path, e.target.value || null) }
                return <div key={f.path}><label htmlFor={id} className="mb-1 block font-semibold">{f.label}</label>{f.long ? <textarea rows={4} {...props} /> : <input type="text" {...props} />}</div>
              })}
            </div>
          </fieldset>
        ))}
      </form>
      <Notice className="mt-10" title="How to publish these details">
        <p>This demonstration cannot save to the website. Copy or download the updated file, then use it to replace <strong>src/data/site.json</strong> in the GitHub repository. The website updates itself a few minutes later.</p>
      </Notice>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <CopyButton text={JSON.stringify(value, null, 2)} label="Copy site.json" className="btn btn-green" />
        <button type="button" className="btn btn-line" onClick={() => downloadJson('site.json', value)}><Download className="size-5" aria-hidden="true" />Download site.json</button>
        <button type="button" className="btn btn-line" disabled={!changed} onClick={() => { draft = structuredClone(site) as unknown as Json; setValue(draft) }}>Undo all changes</button>
        <span className="text-muted" aria-live="polite">{changed ? 'You have changes that are not on the website.' : 'No changes yet.'}</span>
      </div>
    </div>
  )
}
