import Link from 'next/link'
import { AccountClient } from '@/components/owner/AccountClient'
import { MemberShell } from '@/components/owner/MemberShell'
import { isOwnerEmail } from '@/lib/marketing'
import { requireSignedIn } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'


export const dynamic = 'force-dynamic'
export default async function AccountPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireSignedIn(pathWithQuery('/account', searchParams))
  const isOwner = isOwnerEmail(user.email)
  return (
    <MemberShell active="/account">
      {isOwner ? (
        <p className="account-owner-link">
          <Link href="/owner/tester-codes">Tester code generator</Link>
        </p>
      ) : null}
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
