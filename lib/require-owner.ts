import { redirect } from 'next/navigation'
import { isOwnerEmail } from './marketing'
import { signInHref } from './safe-next'
import { getCurrentUser } from './session'

export async function requireOwner(nextPath: string) {
  const user = await getCurrentUser()
  if (!user) redirect(signInHref(nextPath))
  if (!isOwnerEmail(user.email)) redirect('/account')
  return user
}
