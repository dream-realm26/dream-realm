export function PageLoading() {
  return (
    <div className="page-loading" role="status" aria-live="polite">
      <p className="page-loading-kicker">Dream Realm</p>
      <div className="page-loading-bar" />
      <div className="page-loading-bar short" />
      <p className="page-loading-note">Opening this page…</p>
    </div>
  )
}
