import Link from 'next/link'
import { AccountClient } from '@/components/owner/AccountClient'
import { MemberShell } from '@/components/owner/MemberShell'
import { isOwnerEmail } from '@/lib/marketing'
import { pageMetadata } from '@/lib/page-metadata'
import type { SearchParamsInput } from '@/lib/page-props'
import { requireSignedIn } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'

export const metadata = pageMetadata('Account', 'Plan, profile, tester access, exports, and account settings.')

export const dynamic = 'force-dynamic'
export default async function AccountPage({
  searchParams,
}: {
  searchParams?: SearchParamsInput
}) {
  const user = await requireSignedIn(pathWithQuery('/account', await searchParams))
  const isOwner = isOwnerEmail(user.email)
  return (
    <MemberShell active="/account">
      {isOwner ? (
        <p className="account-owner-link">
          <Link href="/owner/tester-codes">Tester code generator</Link>
          {' · '}
          <Link href="/owner/testimonies">Shared Dreams review</Link>
          {' · '}
          <Link href="/owner/marketing-export">Marketing opt-in export</Link>
          {' · '}
          <Link href="/owner/symbol-synonyms">Symbol synonym map</Link>
        </p>
      ) : null}
      <AccountClient
        email={user.email}
        name={user.name}
        plan={user.plan}
        effectivePlan={user.effectivePlan}
        testerAccessEndsAt={user.testerAccessEndsAt}
        marketingOptIn={user.marketingOptIn}
        hasBillingAccount={Boolean(user.stripeCustomerId)}
      />
    </MemberShell>
  )
}
