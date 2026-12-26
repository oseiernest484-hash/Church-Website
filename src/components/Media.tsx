import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'
import type { Media } from '../types'
import { asset, cx, formatClock, isApp } from '../utils'
import { Photo, VideoThumb } from './Photo'

/** Only one recording plays at a time, wherever it is on the page. */
let current: HTMLMediaElement | null = null
function claim(el: HTMLMediaElement) {
  if (current && current !== el) current.pause()
  current = el
}

/**
 * In the Android app, files are read from the app itself, where moving to a
 * new position is unreliable. Loading the whole file first solves that. On the
 * website the browser streams it as usual.
 */
function useMediaUrl(src: string): [url: string | undefined, failed: boolean] {
  const direct = !isApp || /^https?:/.test(src)
  const [state, setState] = useState<{ src: string; url?: string; failed: boolean }>({ src, failed: false })
  useEffect(() => {
    if (direct) return
    let live = true
    let made: string | undefined
    fetch(asset(src))
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(src))))
      .then((b) => {
        if (!live) return
        made = URL.createObjectURL(b)
        setState({ src, url: made, failed: false })
      })
      .catch(() => live && setState({ src, failed: true }))
    return () => {
      live = false
      if (made) URL.revokeObjectURL(made)
    }
  }, [src, direct])
  if (direct) return [asset(src), false]
  return state.src === src ? [state.url, state.failed] : [undefined, false]
}

function VideoFile({ src, poster, title, onError }: { src: string; poster?: string; title: string; onError: () => void }) {
  const [url, failed] = useMediaUrl(src)
  useEffect(() => { if (failed) onError() }, [failed, onError])
  return (
    // The browser's own controls cover play, progress, volume and full screen on every phone.
    <video
      controls playsInline preload="none" poster={poster ? asset(poster) : undefined} src={url}
      onPlay={(e) => claim(e.currentTarget)} onError={() => url && onError()}
      className="aspect-video w-full rounded-[6px] bg-forest-950" aria-label={title}
    />
  )
}

export function AudioPlayer({ src, title, subtitle, onPrevious, onNext, autoPlay }: { src: string; title: string; subtitle?: string; onPrevious?: () => void; onNext?: () => void; autoPlay?: boolean }) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState(false)
  const [url, failed] = useMediaUrl(src)

  useEffect(() => {
    const el = ref.current
    setTime(0)
    // A cached file can report its length before this effect runs.
    setDuration(el && el.readyState >= 1 ? el.duration : 0)
    setError(false)
    setPlaying(false)
    if (autoPlay && url) el?.play().catch(() => {})
    return () => el?.pause()
  }, [url, autoPlay])

  const toggle = () => {
    const el = ref.current
    if (!el) return
    if (el.paused) el.play().catch(() => setError(true))
    else el.pause()
  }

  return (
    <div className="card p-4" role="group" aria-label={`Audio player: ${title}`}>
      <audio
        ref={ref}
        src={url}
        preload="metadata"
        muted={muted}
        onPlay={(e) => { claim(e.currentTarget); setPlaying(true) }}
        onPause={() => setPlaying(false)}
        onEnded={() => onNext?.()}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
        onError={() => url && setError(true)}
      />
      <div className="mb-3">
        <p className="font-semibold leading-snug">{title}</p>
        {subtitle && <p className="text-base text-muted">{subtitle}</p>}
      </div>
      {error || failed ? (
        <p role="alert">This recording could not be loaded. Check your connection, then reload the page.</p>
      ) : (
        <>
          <input
            type="range" min={0} max={duration || 0} step="any" value={time}
            onChange={(e) => { const t = Number(e.target.value); if (ref.current) ref.current.currentTime = t; setTime(t) }}
            aria-label="Position in recording" aria-valuetext={`${formatClock(time)} of ${formatClock(duration)}`}
            className="h-6 w-full accent-forest-700"
          />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {onPrevious && <button type="button" className="icon-btn" onClick={onPrevious} aria-label="Previous recording"><SkipBack className="size-5" /></button>}
            <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="inline-flex size-12 items-center justify-center rounded-full bg-forest-800 text-white hover:bg-forest-700">
              {playing ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
            </button>
            {onNext && <button type="button" className="icon-btn" onClick={onNext} aria-label="Next recording"><SkipForward className="size-5" /></button>}
            <span className="ml-1 tabular-nums text-muted">{formatClock(time)} / {formatClock(duration)}</span>
            <span className="ml-auto flex items-center">
              <button type="button" className="icon-btn" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted}>
                {muted || volume === 0 ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
              </button>
              <input
                type="range" min={0} max={1} step={0.05} value={muted ? 0 : volume} aria-label="Volume"
                onChange={(e) => { const v = Number(e.target.value); setVolume(v); setMuted(v === 0); if (ref.current) ref.current.volume = v }}
                className="h-6 w-20 accent-forest-700 sm:w-28"
              />
            </span>
          </div>
        </>
      )}
    </div>
  )
}

/** YouTube is contacted only after the visitor presses play. */
/** YouTube refuses to play inside a page that hides its address, so the address is always sent. */
export function YouTubeFrame({ src, title }: { src: string; title: string }) {
  return (
    <iframe
      src={src} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
      className="aspect-video w-full rounded-[6px] bg-forest-950"
    />
  )
}

export function YouTube({ videoId, title, photo }: { videoId: string; title: string; photo: string }) {
  const [open, setOpen] = useState(false)
  if (open) return <YouTubeFrame src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`} title={title} />
  return (
    <button type="button" onClick={() => { current?.pause(); setOpen(true) }} className="group relative block aspect-video w-full overflow-hidden rounded-[6px]" aria-label={`Play video: ${title}`}>
      <VideoThumb videoId={videoId} photo={photo} className="size-full" />
      <PlayBadge />
    </button>
  )
}

/** Some phones and networks refuse to play YouTube inside another page. */
export const OpenOnYouTube = ({ videoId }: { videoId: string }) => (
  <p className="mt-2"><a className="link inline-flex min-h-11 items-center" href={`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`} target="_blank" rel="noreferrer">Open this video on YouTube</a></p>
)

export function PlayBadge({ small }: { small?: boolean }) {
  return (
    <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <span className={cx('flex items-center justify-center rounded-full bg-gold-400 text-forest-950 shadow-lg group-hover:bg-gold-300', small ? 'size-13' : 'size-18')}>
        <Play className={cx('ml-1 fill-current', small ? 'size-6' : 'size-8')} />
      </span>
    </span>
  )
}

export function MediaBlock({ media, title, subtitle, photo }: { media: Media; title: string; subtitle?: string; photo: string }) {
  const [error, setError] = useState(false)
  const fail = useCallback(() => setError(true), [])
  if (media.type === 'youtube') return <><YouTube videoId={media.videoId} title={title} photo={photo} /><OpenOnYouTube videoId={media.videoId} /></>
  if (media.type === 'audio')
    return (
      <div className="space-y-4">
        <Photo id={photo} alt="" sizes="(min-width: 64rem) 60vw, 100vw" className="aspect-video w-full rounded-[6px]" />
        <AudioPlayer src={media.src} title={title} subtitle={subtitle} />
      </div>
    )
  if (media.type === 'video' && !error)
    return <VideoFile src={media.src} poster={media.poster} title={title} onError={fail} />
  return (
    <figure>
      <Photo id={photo} sizes="(min-width: 64rem) 60vw, 100vw" className="aspect-video w-full rounded-[6px]" />
      <figcaption className="mt-3 text-muted">
        {error ? 'This video could not be loaded. Check your connection, then reload the page.' : 'No recording has been added yet.'}
      </figcaption>
    </figure>
  )
}
