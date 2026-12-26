import { useState } from 'react'
import { photos } from '../data'
import { asset, cx } from '../utils'
import { Weave } from './Weave'

const widths = [400, 640, 960, 1280, 1800]

interface Props {
  id: string
  className?: string
  /** How wide the picture is shown, so phones download a small file. */
  sizes?: string
  eager?: boolean
  /** Pass "" when nearby text already says the same thing. */
  alt?: string
  contain?: boolean
}

/** Every photograph on the site goes through here: responsive sizes, lazy loading and a woven fallback. */
export function Photo({ id, className, sizes = '(min-width: 64rem) 33vw, 100vw', eager, alt, contain }: Props) {
  const [failed, setFailed] = useState(false)
  const photo = photos[id]
  if (!photo || failed) {
    return (
      <div className={cx('overflow-hidden bg-forest-800', className)} role={alt === '' ? undefined : 'img'} aria-label={alt === '' ? undefined : (alt ?? photo?.alt ?? 'Photograph not available')}>
        <Weave scale={0.75} />
      </div>
    )
  }
  const remote = photo.src.startsWith('https://images.unsplash.com/')
  const local = /^photos\/.+\.webp$/.test(photo.src)
  const at = (w: number) => `${photo.src}?auto=format&fit=max&q=70&w=${w}`
  return (
    <img
      src={remote ? at(960) : asset(photo.src)}
      srcSet={remote ? widths.map((w) => `${at(w)} ${w}w`).join(', ') : local ? `${asset(photo.src.replace('.webp', '-800.webp'))} 800w, ${asset(photo.src)} 1600w` : undefined}
      sizes={remote || local ? sizes : undefined}
      alt={alt ?? photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      onError={() => setFailed(true)}
      style={{ objectPosition: photo.focus }}
      className={cx('bg-forest-100', contain ? 'object-contain' : 'object-cover', className)}
    />
  )
}

export function PhotoCredit({ id, className }: { id: string; className?: string }) {
  const photo = photos[id]
  if (!photo?.by) return null
  if (!photo.page) return <span className={cx('text-sm', className)}>Photograph: {photo.by}</span>
  return (
    <span className={cx('text-sm', className)}>
      Demonstration photograph by{' '}
      <a href={photo.page} target="_blank" rel="noreferrer" className="underline underline-offset-2">
        {photo.by}
      </a>{' '}
      on Unsplash. It does not show SDA Santasi.
    </span>
  )
}

/** The picture for a YouTube video. Falls back to a church photograph. */
export function VideoThumb({ videoId, photo, className }: { videoId: string; photo: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <Photo id={photo} alt="" className={className} />
  return <img src={`https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className={cx('bg-forest-800 object-cover', className)} />
}
