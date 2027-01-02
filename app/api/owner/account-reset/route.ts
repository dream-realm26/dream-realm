import {
  findResetMember,
  listRecentAccountResets,
  listResetMembers,
  previewAccountReset,
  resetMemberAccountData,
  resetTargetError,
} from '@/lib/account-reset'
import { ownerResetAllowed } from '@/lib/account-reset'
import { getCurrentUser } from '@/lib/session'

async function ownerActor() {
  const user = await getCurrentUser()
  if (!user || !ownerResetAllowed(user.email)) return null
  return user
}

export async function GET(req: Request) {
  const actor = await ownerActor()
  if (!actor) return Response.json({ error: 'Not allowed.' }, { status: 403 })

  const url = new URL(req.url)
  const userId = url.searchParams.get('userId') || ''
  const email = url.searchParams.get('email') || ''
  if (userId || email) {
    const member = await findResetMember({ userId: userId || undefined, email: email || undefined })
    const blocked = resetTargetError(actor, member)
    if (blocked || !member) {
      return Response.json({ error: blocked || 'That account was not found.' }, { status: member ? 403 : 404 })
    }
    return Response.json(await previewAccountReset(member))
  }

  const [members, recent] = await Promise.all([listResetMembers(), listRecentAccountResets(10)])
  return Response.json({ members, recent })
}

export async function POST(req: Request) {
  const actor = await ownerActor()
  if (!actor) return Response.json({ error: 'Not allowed.' }, { status: 403 })

  let body: { userId?: unknown; confirmationEmail?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const userId = typeof body.userId === 'string' ? body.userId.trim() : ''
  const confirmationEmail = typeof body.confirmationEmail === 'string' ? body.confirmationEmail : ''
  if (!userId) return Response.json({ error: 'Choose an account to reset.' }, { status: 400 })

  const member = await findResetMember({ userId })
  const blocked = resetTargetError(actor, member)
  if (blocked || !member) {
    return Response.json({ error: blocked || 'That account was not found.' }, { status: member ? 403 : 404 })
  }

  try {
    const result = await resetMemberAccountData({
      actorId: actor.id,
      actorEmail: actor.email,
      targetUserId: member.id,
      confirmationEmail,
    })
    const recent = await listRecentAccountResets(10)
    return Response.json({ ok: true, ...result, recent })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The account data could not be reset.'
    const status = message === 'That account was not found.' ? 404 : 400
    return Response.json({ error: message }, { status })
  }
}
