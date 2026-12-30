import { AccountClient } from '@/components/owner/AccountClient'
import { MemberShell } from '@/components/owner/MemberShell'
import { requireSignedIn } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'


export const dynamic = 'force-dynamic'
export default async function AccountPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireSignedIn(pathWithQuery('/account', searchParams))
  return (
    <MemberShell active="/account">
      <AccountClient
        email={user.email}
        name={user.name}
        plan={user.plan}
        effectivePlan={user.effectivePlan}
        testerAccessEndsAt={user.testerAccessEndsAt}
        marketingOptIn={user.marketingOptIn}
      />
    </MemberShell>
  )
}
