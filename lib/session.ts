import { getServerSession } from 'next-auth'
import { authOptions, hasAuthSecret } from './auth'
import { findUserById } from './store'
import type { UserRecord } from './types'

export async function getCurrentUser(): Promise<UserRecord | null> {
  if (!hasAuthSecret()) return null
  const session = await getServerSession(authOptions)
  const id = session?.user?.id
  if (!id) return null
  return findUserById(id)
}
