import Link from 'next/link'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { findUserByUnsubscribeToken, setMarketingOptIn } from '@/lib/store'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('Unsubscribe', 'Turn off marketing email from Dream Realm.')

export const dynamic = 'force-dynamic'

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams?: Promise<{ token?: string } | undefined>
}) {
  const token = (await searchParams)?.token?.trim() ?? ''
  const user = token ? await findUserByUnsubscribeToken(token) : null
  if (user?.marketingOptIn) {
    await setMarketingOptIn(user.id, false)
  }

  const title = user ? 'You are unsubscribed' : 'This unsubscribe link is not valid'
  const copy = user
    ? 'Marketing emails from Dream Realm are turned off for this account. You can turn them back on later in Account settings.'
    : 'This link is missing or no longer matches an account. You can also turn marketing emails off from Account settings after you sign in.'

  return (
    <div className="owner-page">
      <OwnerHeader back={false} />
      <div className="owner-container">
        <h1 className="page-title">{title}</h1>
        <p className="lead">{copy}</p>
        <p className="result-empty-actions">
          <Link href="/" className="list-link">Return home</Link>
          <Link href="/account" className="list-link">Account settings</Link>
        </p>
      </div>
      <OwnerFooter />
    </div>
  )
}
