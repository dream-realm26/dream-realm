import Link from 'next/link'
import { MemberShell } from '@/components/owner/MemberShell'
import { pageMetadata } from '@/lib/page-metadata'
import { requireOwnerOrNotFound } from '@/lib/require-owner'
import { getCurrentUser } from '@/lib/session'
import { formatDreamImageRevenue } from '@/lib/dream-image-credits'
import { isOwnerEmail } from '@/lib/marketing'
import { getDreamImageSalesSummary } from '@/lib/store'

const OWNER_PAGES = [
  {
    href: '/owner/tester-codes',
    title: 'Tester Codes',
    description: 'Create and review codes for pre-launch testers.',
  },
  {
    href: '/owner/testimonies',
    title: 'Shared Dreams review',
    description: 'Review dreams members offered to share.',
  },
  {
    href: '/owner/marketing-export',
    title: 'Marketing Export',
    description: 'Download the list of marketing opt-in accounts.',
  },
  {
    href: '/owner/symbol-synonyms',
    title: 'Symbol Synonyms',
    description: 'Edit the words grouped under each symbol.',
  },
] as const

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  const user = await getCurrentUser()
  if (!user || !isOwnerEmail(user.email)) {
    return { title: 'Dream Realm', robots: { index: false, follow: false } }
  }
  return {
    ...pageMetadata('Admin', 'Owner tools for tester codes, shared dreams, marketing export, and symbol synonyms.'),
    robots: { index: false, follow: false },
  }
}

export default async function AdminPage() {
  await requireOwnerOrNotFound()
  const sales = await getDreamImageSalesSummary()

  return (
    <MemberShell active="/admin">
      <h1 className="page-heading">Admin</h1>
      <p className="admin-lead">Owner tools for this site.</p>
      <section className="admin-card admin-sales-card" aria-labelledby="dream-image-sales-heading">
        <h2 id="dream-image-sales-heading">Dream Images sales</h2>
        <p>Packs sold: {sales.packsSold}</p>
        <p>Credits sold: {sales.creditsSold}</p>
        <p>Credits used: {sales.creditsUsed}</p>
        <p>Revenue: {formatDreamImageRevenue(sales.revenueCents)}</p>
      </section>
      <div className="admin-card-grid">
        {OWNER_PAGES.map((page) => (
          <Link key={page.href} href={page.href} className="admin-card">
            <h2>{page.title}</h2>
            <p>{page.description}</p>
          </Link>
        ))}
      </div>
    </MemberShell>
  )
}
