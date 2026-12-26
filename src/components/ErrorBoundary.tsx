import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="wrap py-24 text-center" role="alert">
        <h1 className="text-4xl">This page did not load</h1>
        <p className="mt-3">Your connection may have dropped, or the website was just updated. Reloading usually fixes it.</p>
        <button type="button" className="btn btn-green mt-6" onClick={() => window.location.reload()}>Reload the page</button>
      </div>
    )
  }
}
