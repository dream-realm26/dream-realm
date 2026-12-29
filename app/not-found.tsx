import Link from 'next/link'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { getCurrentUser } from '@/lib/session'

export const dynamic = 'force-dynamic'

export default async function NotFound() {
  const user = await getCurrentUser()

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
          {user ? <Link href="/dashboard" className="gold-btn not-found-secondary">Dashboard</Link> : null}
        </div>
      </div>
      <OwnerFooter />
    </div>
  )
}
