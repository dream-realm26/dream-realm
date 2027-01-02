import Link from 'next/link'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { NotFoundDashboardLink } from '@/components/owner/NotFoundDashboardLink'
import { OwnerFooter } from '@/components/owner/SiteChrome'

export default function NotFound() {
  return (
    <div className="owner-page">
      <OwnerHeader back={false} />
      <div className="owner-container not-found">
        <h1 className="page-title">This path has faded like a dream</h1>
        <p className="lead">
          The page you asked for is not here. You can return home, or open the plans and begin again.
        </p>
        <div className="not-found-actions">
          <Link href="/" className="gold-btn">Return home</Link>
          <Link href="/page2" className="gold-btn not-found-secondary">View plans</Link>
          <NotFoundDashboardLink />
        </div>
      </div>
      <OwnerFooter />
    </div>
  )
}
