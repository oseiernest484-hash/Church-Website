import { useId } from 'react'
import { cx } from '../utils'

/** A stepped diamond is four overlapping bars, repeated in three colours. */
const steps = [[24, 48], [18, 36], [12, 24], [4, 12]]
const rings: [string, number][] = [['#14492f', 0], ['#e0b341', 4], ['#0a2a1c', 8]]

/**
 * The site's signature: a woven strip in the church colours, based on the
 * block-and-stripe structure of strip-woven cloth from around Kumasi. It is an
 * original pattern, used as a seam between sections and in place of any
 * photograph that cannot be loaded.
 */
export function Weave({ className, scale = 1, direction = 'down' }: { className?: string; scale?: number; direction?: 'down' | 'across' }) {
  const id = useId()
  const transform = `scale(${scale})${direction === 'across' ? ' rotate(-90)' : ''}`
  return (
    <svg className={cx('block', className)} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={id} width="56" height="168" patternUnits="userSpaceOnUse" patternTransform={transform}>
          <rect width="56" height="168" fill="#14492f" />
          {/* Warp-striped block */}
          <rect x="4" width="4" height="56" fill="#e0b341" />
          <rect x="12" width="2" height="56" fill="#fff" />
          <rect x="18" width="20" height="56" fill="#0a2a1c" />
          <rect x="26" width="4" height="56" fill="#e0b341" />
          <rect x="42" width="2" height="56" fill="#fff" />
          <rect x="48" width="4" height="56" fill="#e0b341" />
          {/* Stepped diamond block */}
          <g transform="translate(0 56)">
            <rect width="56" height="56" fill="#c8961e" />
            {rings.map(([fill, inset]) => (
              <g key={inset} fill={fill}>
                {steps.map(([y, w]) => {
                  const width = w - inset * 2
                  const height = 56 - (y + inset) * 2
                  return width > 0 && height > 0 && <rect key={y} x={28 - width / 2} y={y + inset} width={width} height={height} />
                })}
              </g>
            ))}
            <rect x="24" y="24" width="8" height="8" fill="#fff" />
          </g>
          {/* Weft-striped block */}
          <g transform="translate(0 112)">
            <rect width="56" height="56" fill="#0f3a27" />
            <rect y="4" width="56" height="5" fill="#e0b341" />
            <rect y="13" width="56" height="2" fill="#fff" />
            <rect y="19" width="56" height="18" fill="#287553" />
            <rect y="26" width="56" height="4" fill="#e0b341" />
            <rect y="41" width="56" height="2" fill="#fff" />
            <rect y="47" width="56" height="5" fill="#e0b341" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
