import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react'
import { useLocalStorage, usePageMeta } from '../hooks'
import { hymnaryUrl, hymnByNumber, hymns } from '../services/hymns'
import { cx, pageUrl } from '../utils'
import { AudioPlayer } from '../components/Media'
import { BackLink, EmptyState, Notice, ShareButton, Tbc } from '../components/ui'

const Lines = ({ lines }: { lines: string[] }) => <>{lines.map((l, i) => <span key={i} className="block pl-6 -indent-6">{l}</span>)}</>

export default function HymnDetail() {
  const { number } = useParams()
  const h = hymnByNumber(Number(number))
  const [favourites, setFavourites] = useLocalStorage<number[]>('hymns.favourites', [])
  usePageMeta(h ? `${h.number}. ${h.title}, SDA Hymnal` : 'Hymn not found', h ? `Hymn ${h.number} in the Seventh-day Adventist Hymnal: ${h.title}. Section: ${h.section}.` : undefined)
  if (!h) return <div className="wrap py-16"><EmptyState title="There is no hymn with that number"><p>The hymnal has hymns 1 to 695.</p><Link to="/hymns" className="btn btn-green mt-5">See all hymns</Link></EmptyState></div>

  const d = h.detail
  const fav = favourites.includes(h.number)
  const previous = hymns[h.number - 2]
  const next = hymns[h.number]
  const row = 'grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line py-2.5'

  return (
    <div className="wrap py-8 sm:py-12">
      <BackLink to="/hymns">All hymns</BackLink>
      <div className="mt-4 flex flex-wrap items-start gap-x-7 gap-y-3 border-b-4 border-gold-500 pb-6">
        <span className="font-serif text-6xl font-bold leading-none text-forest-700 sm:text-7xl" aria-hidden="true">{h.number}</span>
        <div className="min-w-0 flex-1 basis-72">
          <h1 className="text-3xl sm:text-5xl"><span className="sr-only">Hymn {h.number}: </span>{h.title}</h1>
          <p className="mt-2 text-lg text-muted">{h.section}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-line btn-small" aria-pressed={fav} onClick={() => setFavourites((p) => (fav ? p.filter((n) => n !== h.number) : [...p, h.number]))}>
            <Heart className={cx('size-4', fav && 'fill-gold-500')} aria-hidden="true" />{fav ? 'Favourite' : 'Add to favourites'}
          </button>
          <ShareButton title={`Hymn ${h.number}: ${h.title}`} text={`SDA Hymnal ${h.number}: ${h.title}`} url={pageUrl(`/hymns/${h.number}`)} />
        </div>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <div>
          {d ? (
            <>
              <h2 className="sr-only">Words</h2>
              <ol className="scripture space-y-7 text-xl">
                {d.verses.map((v, i) => (
                  <li key={i}>
                    <div className="grid grid-cols-[2rem_1fr]">
                      <span className="font-sans text-lg font-bold text-forest-600">{i + 1}</span>
                      <div><Lines lines={v} /></div>
                    </div>
                    {d.refrain && (
                      <div className="ml-8 mt-3 border-l-4 border-gold-400 pl-4 italic">
                        {i === 0 ? <><span className="block font-sans text-base font-semibold not-italic text-muted">Refrain</span><Lines lines={d.refrain} /></> : <span className="font-sans text-base not-italic text-muted">Refrain</span>}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-muted">Public domain text. The wording may differ slightly from your printed hymnal.</p>
              {d.notes && <p className="mt-2 text-muted">{d.notes}</p>}
            </>
          ) : (
            <Notice title="The words are not shown here">
              <p>We have not confirmed that this hymn is free to publish. Please use a printed hymnal, or look it up in the Hymnary.org reference library.</p>
              <p><a className="link" href={hymnaryUrl(h.number)} target="_blank" rel="noreferrer">Find hymn {h.number} on Hymnary.org</a></p>
            </Notice>
          )}
        </div>
        <aside className="space-y-8">
          {d?.audio && (
            <div>
              <h2 className="mb-3 text-2xl">Listen to the tune</h2>
              <AudioPlayer src={d.audio} title={h.title} subtitle={d.tune} />
              <p className="mt-2 text-base text-muted">Demonstration audio, played by a computer from a public domain tune.</p>
            </div>
          )}
          <div>
            <h2 className="text-2xl">Hymn details</h2>
            <dl className="mt-3 border-t border-line">
              <div className={row}><dt className="text-muted">Number</dt><dd>{h.number}</dd></div>
              <div className={row}><dt className="text-muted">Words by</dt><dd>{d ? `${d.author}, ${d.year}` : <Tbc>Not yet verified</Tbc>}</dd></div>
              <div className={row}><dt className="text-muted">Tune</dt><dd>{d?.tune ?? <Tbc>Not yet verified</Tbc>}</dd></div>
              <div className={row}><dt className="text-muted">Section</dt><dd><Link className="link" to={`/hymns?section=${encodeURIComponent(h.section)}`}>{h.section}</Link></dd></div>
              <div className={row}><dt className="text-muted">Theme</dt><dd><Link className="link" to={`/hymns?theme=${encodeURIComponent(h.theme)}`}>{h.theme}</Link></dd></div>
              <div className={row}><dt className="text-muted">Reference</dt><dd><a className="link" href={hymnaryUrl(h.number)} target="_blank" rel="noreferrer">Hymnary.org</a></dd></div>
            </dl>
          </div>
        </aside>
      </div>
      <nav aria-label="Hymns" className="mt-14 flex justify-between gap-3 border-t border-line pt-6">
        {previous ? <Link className="btn btn-line" to={`/hymns/${previous.number}`}><ChevronLeft className="size-5" aria-hidden="true" /><span>Hymn {previous.number}</span></Link> : <span />}
        {next ? <Link className="btn btn-line" to={`/hymns/${next.number}`}><span>Hymn {next.number}</span><ChevronRight className="size-5" aria-hidden="true" /></Link> : <span />}
      </nav>
    </div>
  )
}
