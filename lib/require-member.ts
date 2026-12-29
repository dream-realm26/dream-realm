import { redirect } from 'next/navigation'
import { signInHref } from './safe-next'
import { getCurrentUser } from './session'
import type { UserRecord } from './types'

export async function requireMember(nextPath: string): Promise<UserRecord> {
  const user = await getCurrentUser()
  if (!user) redirect(signInHref(nextPath))
  if (user.plan !== 'seeker' && user.plan !== 'disciple') redirect('/page2')
  return user
}
