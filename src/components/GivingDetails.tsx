import { ShieldCheck, Smartphone } from 'lucide-react'
import { site } from '../data'
import { CopyButton } from './ui'

const label = 'text-base uppercase tracking-wide text-muted'

/** The church's approved mobile money account, from site.json. */
export function GivingDetails({ className = '' }: { className?: string }) {
  const { phone, accountName } = site.giving
  if (!phone) return null
  return (
    <section aria-labelledby="momo" className={`overflow-hidden rounded-[1.25rem] border border-line bg-white text-charcoal ${className}`}>
      <div className="bg-[#f5cf27] px-5 py-5 text-[#1f1a05]">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full border border-[#1f1a05]/40 px-3 py-0.5 text-sm font-semibold uppercase tracking-wide">Mobile money</span>
          <span className="text-xl font-bold">MTN MoMo</span>
        </div>
        <h3 id="momo" className="mt-3 font-sans text-2xl font-bold !text-[#1f1a05]">Support God’s Work</h3>
        <p className="mt-1">Your generosity helps Santasi SDA Church advance its mission.</p>
      </div>
      <div className="px-5 pb-5 pt-4">
        <p className="flex items-center gap-2 text-lg font-bold"><Smartphone className="size-5 text-gold-700" aria-hidden="true" />Mobile Money Details</p>
        <dl className="mt-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
            <div><dt className={label}>MTN MoMo number</dt><dd className="whitespace-nowrap text-[1.7rem] font-bold leading-tight">{phone}</dd></div>
            <dd><CopyButton text={phone.replace(/\D/g, '')} label="Copy" className="btn btn-line btn-small !rounded-full" /></dd>
          </div>
          <div className="pt-4"><dt className={label}>Account name</dt><dd className="text-xl font-bold">{accountName}</dd></div>
        </dl>
        <p className="mt-5 flex gap-2 text-base"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-forest-600" aria-hidden="true" />Please verify the account name before confirming your payment.</p>
      </div>
    </section>
  )
}
