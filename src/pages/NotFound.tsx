import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks'

export default function NotFound() {
  usePageMeta('Page not found')
  return (
    <div className="wrap py-20 text-center sm:py-28">
      <h1 className="text-4xl sm:text-6xl">We could not find that page</h1>
      <p className="mx-auto mt-4 max-w-lg text-lg text-muted">The link may be old or mistyped. You can search the website or start again from the home page.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link className="btn btn-green" to="/">Go to the home page</Link><Link className="btn btn-line" to="/search">Search the website</Link></div>
    </div>
  )
}
