import { redirect } from 'next/navigation'
import { getCurrentUser } from './session'
import type { UserRecord } from './types'

export async function requireMember(): Promise<UserRecord> {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in?next=/dashboard')
  if (user.plan !== 'seeker' && user.plan !== 'disciple') redirect('/page2')
  return user
}
