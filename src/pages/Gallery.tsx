import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import seo from '../data/seo.json'
import { categories, photos } from '../data'
import { useCollection, usePageMeta } from '../hooks'
import { useFilters } from '../hooks/useFilters'
import type { GalleryImage } from '../types'
import { cx, plural } from '../utils'
import { PlayBadge, YouTube } from '../components/Media'
import { Photo, PhotoCredit, VideoThumb } from '../components/Photo'
import { EmptyState, PageHeader, ResultCount, Section } from '../components/ui'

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
          {image.videoId
            ? <div key={image.id} className="pointer-events-auto w-full max-w-4xl"><YouTube videoId={image.videoId} title={image.caption} photo={image.photo} /></div>
            : <Photo key={image.id} id={image.photo} eager contain sizes="100vw" className="pointer-events-auto max-h-full max-w-full !bg-transparent" />}
          <button type="button" className={cx(button, 'pointer-events-auto absolute left-0', image.videoId && 'max-xl:bottom-0')} onClick={() => go(-1)} aria-label="Previous"><ChevronLeft className="size-7" /></button>
          <button type="button" className={cx(button, 'pointer-events-auto absolute right-0', image.videoId && 'max-xl:bottom-0')} onClick={() => go(1)} aria-label="Next"><ChevronRight className="size-7" /></button>
        </div>
        <div className="pointer-events-auto mx-auto max-w-3xl text-center" aria-live="polite">
          <p className="text-lg font-semibold">{image.caption}</p>
          <p className="text-forest-200">{!image.videoId && <PhotoCredit id={image.photo} />} {!image.videoId && photos[image.photo]?.page && <a className="underline underline-offset-2" href={photos[image.photo].page} target="_blank" rel="noreferrer">View full size</a>}</p>
        </div>
      </div>
    </dialog>
  )
}

export default function Gallery() {
  usePageMeta(...(seo['/gallery'] as [string, string]))
  const all = useCollection('gallery')
  const f = useFilters()
  const [params, setParams] = useSearchParams()
  const album = params.get('album')
  const kind = params.get('show') ?? 'all'
  const set = (key: string, value: string | null) => { const p = new URLSearchParams(params); if (value) p.set(key, value); else p.delete(key); setParams(p, { replace: true }) }
  const albums = useMemo(() => [...new Set(all.map((g) => g.album).filter((a): a is string => !!a))].map((name) => ({ name, items: all.filter((g) => g.album === name) })), [all])
  const list = useMemo(() => all.filter((g) => (!album || g.album === album) && (kind === 'all' || (kind === 'videos') === !!g.videoId) && (f.category === 'All' || g.category === f.category)), [all, f.category, album, kind])
  const [open, setOpen] = useState<number | null>(null)
  const used = categories.gallery.filter((c) => all.some((g) => g.category === c))
  const reset = () => { f.reset(); setParams({}, { replace: true }) }
  const count = (items: GalleryImage[]) => [plural(items.filter((g) => !g.videoId).length, 'photograph'), plural(items.filter((g) => g.videoId).length, 'video')].filter((t) => !t.startsWith('0')).join(', ')
  return (
    <>
      <PageHeader title="Gallery" intro="Moments of worship, music and friendship at Santasi SDA Church." />
      <Section className="!pt-10">
        <h2 className="text-3xl">Albums</h2>
        <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {albums.map((a) => (
            <li key={a.name}>
              <button type="button" aria-pressed={album === a.name} onClick={() => set('album', album === a.name ? null : a.name)} className={cx('block h-full w-full overflow-hidden rounded-[6px] border-2 text-left', album === a.name ? 'border-forest-800 bg-forest-100' : 'border-line bg-white hover:border-forest-600')}>
                {a.items[0].videoId ? <VideoThumb videoId={a.items[0].videoId} photo={a.items[0].photo} className="aspect-[4/3] w-full" /> : <Photo id={a.items[0].photo} alt="" sizes="(min-width: 64rem) 16rem, 50vw" className="aspect-[4/3] w-full" />}
                <span className="block p-3"><span className="block font-serif text-lg leading-tight">{a.name}</span><span className="text-base text-muted">{count(a.items)}</span></span>
              </button>
            </li>
          ))}
        </ul>
        <h2 className="mt-14 text-3xl">{album ?? 'All photographs and videos'}</h2>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Photographs or videos">
          {[['all', 'Everything'], ['photos', 'Photographs'], ['videos', 'Videos']].map(([v, l]) => <button key={v} type="button" aria-pressed={kind === v} onClick={() => set('show', v === 'all' ? null : v)} className={cx('btn btn-small', kind === v ? 'btn-green' : 'btn-line')}>{l}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {['All', ...used].map((c) => <button key={c} type="button" aria-pressed={f.category === c} onClick={() => f.setCategory(c)} className={cx('btn btn-small', f.category === c ? 'btn-green' : 'btn-line')}>{c === 'All' ? 'All categories' : c}</button>)}
        </div>
        <div className="mb-4 mt-6"><ResultCount>{count(list) || 'Nothing found'}</ResultCount></div>
        {list.length ? (
          <ul className="columns-1 gap-4 min-[28rem]:columns-2 lg:columns-3">
            {list.map((g, i) => (
              <li key={g.id} className="mb-4 break-inside-avoid">
                <button type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-[6px] text-left" aria-label={`${g.videoId ? 'Play video' : 'View photograph'}: ${g.caption}`}>
                  {g.videoId
                    ? <><VideoThumb videoId={g.videoId} photo={g.photo} className="aspect-video w-full" /><PlayBadge small /></>
                    : <Photo id={g.photo} alt="" sizes="(min-width: 64rem) 25rem, (min-width: 28rem) 50vw, 100vw" className={cx('w-full transition-transform duration-300 group-hover:scale-[1.03]', ['aspect-[4/3]', 'aspect-square', 'aspect-[3/2]'][i % 3])} />}
                </button>
                <p className="mt-1.5 leading-snug">{g.caption}</p>
                <p className="text-base text-muted">{g.category}</p>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="Nothing in this group yet" onReset={reset} resetLabel="Show everything" />}
        <p className="mt-8 max-w-3xl text-muted">The photographs were taken by Arhin Lens for Santasi Adventist Youth Ministries on Sabbath 28 September 2024. If you or your child are in a picture and you would like it removed, please contact the church.</p>
      </Section>
      {open !== null && list[open] && <Lightbox list={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  )
}
