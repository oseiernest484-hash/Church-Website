import { Link } from 'react-router-dom'
import { EmptyState } from './ui'

export const MissingRecord = ({ title, to, label }: { title: string; to: string; label: string }) => (
  <div className="wrap py-16">
    <EmptyState title={title}>
      <p>It may have been renamed or removed.</p>
      <Link to={to} className="btn btn-green mt-5">{label}</Link>
    </EmptyState>
  </div>
)
