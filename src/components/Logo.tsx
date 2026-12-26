import { site } from '../data'
import { asset, cx } from '../utils'

/**
 * The church's own logo, traced from the artwork it supplied. Keep its shape,
 * proportions and single colour: use logo.svg on light backgrounds and
 * logo-white.svg on dark ones.
 */
export function Logo({ light, className }: { light?: boolean; className?: string }) {
  return <img src={asset(light ? 'logo-white.svg' : 'logo.svg')} alt="Santasi Seventh-day Adventist Church" width={864} height={793} className={cx('w-auto', className)} />
}

/** The flame and open Bible alone, for places too small to read the full logo. */
export function Mark({ light, className = 'h-11' }: { light?: boolean; className?: string }) {
  return <img src={asset(light ? 'logo-symbol-white.svg' : 'logo-symbol.svg')} alt="" width={381} height={343} className={cx('w-auto', className)} />
}

/** Symbol and name side by side, for the header on phones. */
export function CompactLogo() {
  return (
    <span className="flex items-center gap-2 min-[390px]:gap-2.5">
      <Mark />
      <span className="leading-tight">
        <span className="block font-serif whitespace-nowrap text-[clamp(0.95rem,4.5vw,1.4rem)] font-bold leading-none text-forest-900">{site.shortName}</span>
        <span className="mt-1 block whitespace-nowrap max-[349px]:hidden text-[0.78rem] leading-none text-muted min-[390px]:text-[0.9rem]">Seventh-day Adventist Church</span>
      </span>
    </span>
  )
}
