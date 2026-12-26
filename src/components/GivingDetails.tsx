import { site } from '../data'
import { CopyButton, Value } from './ui'

/** The church's approved account for tithes and offerings, from site.json. */
export function GivingDetails() {
  const { method, phone, accountName } = site.giving
  if (!phone) return <Value of={null} />
  return (
    <div>
      <dl className="space-y-2">
        <div><dt className="text-muted">{method}</dt><dd className="text-2xl font-bold text-forest-800">{phone}</dd></div>
        <div><dt className="text-muted">Account name</dt><dd className="font-semibold">{accountName}</dd></div>
      </dl>
      <CopyButton text={phone.replace(/\D/g, '')} label="Copy the number" className="btn btn-line btn-small mt-4 bg-white" />
    </div>
  )
}
