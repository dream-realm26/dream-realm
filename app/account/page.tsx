import Link from 'next/link'
import { AccountClient } from '@/components/owner/AccountClient'
import { MemberShell } from '@/components/owner/MemberShell'
import { canBuyDreamImageCredits, dreamImageCreditsOpen } from '@/lib/dream-image-credits'
import { isOwnerEmail } from '@/lib/marketing'
import { pageMetadata } from '@/lib/page-metadata'
import type { SearchParamsInput } from '@/lib/page-props'
import { requireSignedIn } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { getDreamImageCredits } from '@/lib/store'

export const metadata = pageMetadata('Account', 'Plan, profile, tester access, exports, and account settings.')

export const dynamic = 'force-dynamic'
export default async function AccountPage({
  searchParams,
}: {
  searchParams?: SearchParamsInput
}) {
  const user = await requireSignedIn(pathWithQuery('/account', await searchParams))
  const isOwner = isOwnerEmail(user.email)
  const canBuyCredits = canBuyDreamImageCredits(user.effectivePlan)
  const credits = canBuyCredits ? await getDreamImageCredits(user.id) : 0
  const freeAccount = user.effectivePlan === 'none'
  return (
    <MemberShell active="/account">
      {isOwner ? (
        <p className="account-owner-link">
          <Link href="/admin">Go to Admin</Link>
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
        dreamImageCredits={credits}
        canBuyDreamImageCredits={canBuyCredits}
        dreamImageCreditsOpen={dreamImageCreditsOpen()}
        freeDreamImages={freeAccount}
      />
    </MemberShell>
  )
}
