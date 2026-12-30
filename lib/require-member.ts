import { redirect } from 'next/navigation'
import { signInHref } from './safe-next'
import { getCurrentUser } from './session'
import type { SessionUser } from './session'

export async function requireMember(nextPath: string): Promise<SessionUser> {
  const user = await getCurrentUser()
  if (!user) redirect(signInHref(nextPath))
  if (user.effectivePlan !== 'seeker' && user.effectivePlan !== 'disciple') redirect('/page2')
  return user
}

export async function requireSignedIn(nextPath: string): Promise<SessionUser> {
  const user = await getCurrentUser()
  if (!user) redirect(signInHref(nextPath))
  return user
}
