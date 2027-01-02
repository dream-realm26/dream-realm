import { cache } from 'react'
import { getServerSession } from 'next-auth'
import { authOptions, hasAuthSecret } from './auth'
import { findUserById, getActiveTesterGrant } from './store'
import { effectivePlan, testerGrantActive } from './tester'
import type { Plan, UserRecord } from './types'

export type SessionUser = UserRecord & {
  effectivePlan: Plan
  testerAccessEndsAt: string | null
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  if (!hasAuthSecret()) return null
  const session = await getServerSession(authOptions)
  const id = session?.user?.id
  if (!id) return null
  const user = await findUserById(id)
  if (!user) return null
  const grant = await getActiveTesterGrant(user.id)
  const grantActive = testerGrantActive(grant)
  return {
    ...user,
    effectivePlan: effectivePlan(user.plan, grantActive),
    testerAccessEndsAt: grantActive && grant ? grant.expiresAt : null,
  }
})
