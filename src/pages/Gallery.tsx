import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import seo from '../data/seo.json'
import { categories, photos } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { useFilters } from '../hooks/useFilters'
import type { GalleryImage } from '../types'
import { cx, plural } from '../utils'
import { Photo, PhotoCredit } from '../components/Photo'
import { EmptyState, Notice, PageHeader, ResultCount, Section } from '../components/ui'

function Lightbox({ list, index, onIndex, onClose }: { list: GalleryImage[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const touch = useRef(0)
  const image = list[index]
  const go = (n: number) => onIndex((index + n + list.length) % list.length)
  useEffect(() => {
    const d = ref.current
    d?.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = ''; d?.close() }
  }, [])
  const button = 'inline-flex size-12 items-center justify-center rounded-full bg-forest-950/80 text-white hover:bg-forest-800'
  return (
    <dialog
      ref={ref} aria-label={image.caption} onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
      onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1) }}
      className="on-dark m-auto h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-white"
    >
      <div className="pointer-events-none flex h-full flex-col p-3 sm:p-6">
        <div className="pointer-events-auto flex items-center justify-between">
          <p className="tabular-nums">{index + 1} of {list.length}</p>
          <button type="button" className={button} onClick={onClose} aria-label="Close" autoFocus><X className="size-6" /></button>
        </div>
        <div className="relative flex min-h-0 flex-1 items-center justify-center py-3">
          <Photo key={image.id} id={image.photo} eager contain sizes="100vw" className="pointer-events-auto max-h-full max-w-full !bg-transparent" />
          <button type="button" className={cx(button, 'pointer-events-auto absolute left-0')} onClick={() => go(-1)} aria-label="Previous photograph"><ChevronLeft className="size-7" /></button>
          <button type="button" className={cx(button, 'pointer-events-auto absolute right-0')} onClick={() => go(1)} aria-label="Next photograph"><ChevronRight className="size-7" /></button>
        </div>
        <div className="pointer-events-auto mx-auto max-w-3xl text-center" aria-live="polite">
          <p className="text-lg font-semibold">{image.caption}</p>
          <p className="text-forest-200"><PhotoCredit id={image.photo} /> {photos[image.photo]?.page && <a className="underline underline-offset-2" href={photos[image.photo].page} target="_blank" rel="noreferrer">View full size</a>}</p>
        </div>
      </div>
    </dialog>
  )
}

export default function Gallery() {
  usePageMeta(...(seo['/gallery'] as [string, string]))
  const all = useCollection('gallery')
  const f = useFilters()
  const list = useMemo(() => all.filter((g) => f.category === 'All' || g.category === f.category), [all, f.category])
  const [open, setOpen] = useState<number | null>(null)
  return (
    <>
      <PageHeader title="Gallery" intro="Moments of worship, music, service and friendship." />
      <Section className="!pt-10">
        <Notice className="mb-8">These are demonstration photographs from Unsplash. They do not show SDA Santasi or its members. Official church photographs will replace them.</Notice>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter photographs by category">
          {['All', ...categories.gallery].map((c) => <button key={c} type="button" aria-pressed={f.category === c} onClick={() => f.setCategory(c)} className={cx('btn btn-small', f.category === c ? 'btn-green' : 'btn-line')}>{c}</button>)}
        </div>
        <div className="mb-4 mt-6"><ResultCount>{plural(list.length, 'photograph')}</ResultCount></div>
        {list.length ? (
          <ul className="columns-1 gap-4 min-[28rem]:columns-2 lg:columns-3">
            {list.map((g, i) => (
              <li key={g.id} className="mb-4 break-inside-avoid">
                <button type="button" onClick={() => setOpen(i)} className="group block w-full overflow-hidden rounded-[6px] text-left" aria-label={`View photograph: ${g.caption}`}>
                  <Photo id={g.photo} alt="" sizes="(min-width: 64rem) 25rem, (min-width: 28rem) 50vw, 100vw" className={cx('w-full transition-transform duration-300 group-hover:scale-[1.03]', ['aspect-[4/3]', 'aspect-[3/4]', 'aspect-square', 'aspect-[3/2]'][i % 4])} />
                </button>
                <p className="mt-1.5 leading-snug">{g.caption}</p>
                <p className="text-base text-muted">{g.category}</p>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="No photographs in this category yet" onReset={f.reset} resetLabel="Show all photographs" />}
      </Section>
      {open !== null && list[open] && <Lightbox list={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  )
}
