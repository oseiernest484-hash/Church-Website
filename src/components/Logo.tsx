import { site } from '../data'

/** A placeholder mark: an open book on woven cloth. It is not the official Adventist logo. */
export function Mark({ className = 'size-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="5" fill="#14492f" />
      <path d="M0 5a5 5 0 0 1 5-5h38a5 5 0 0 1 5 5v2H0z" fill="#e0b341" />
      <path d="M0 9h48v1.6H0z" fill="#fff" />
      <path d="M24 20c-3.6-2.9-8.400-3.900-15-3.700v18.900c6.500-.2 11.300.9 15 3.800 3.700-2.900 8.500-4 15-3.800V16.300c-6.600-.2-11.400.8-15 3.700z" fill="#fff" />
      <path d="M24 20v19" stroke="#14492f" strokeWidth="1.8" />
      <path d="M13 22.300c3 .1 5.400.7 7.500 1.800M13 27.300c3 .1 5.400.7 7.500 1.800M35 22.300c-3 .1-5.400.7-7.500 1.800M35 27.300c-3 .1-5.400.7-7.500 1.800" stroke="#c8961e" strokeWidth="1.800" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ light }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <Mark />
      <span className="leading-tight">
        <span className={`block font-serif text-[1.45rem] font-bold leading-none ${light ? 'text-white' : 'text-forest-900'}`}>{site.shortName}</span>
        <span className={`mt-1 block text-[0.9rem] leading-none ${light ? 'text-forest-200' : 'text-muted'}`}>Seventh-day Adventist Church</span>
      </span>
    </span>
  )
}
