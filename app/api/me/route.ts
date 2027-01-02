import { isOwnerEmail } from '@/lib/marketing'
import { getCurrentUser } from '@/lib/session'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return Response.json({ signedIn: false })
  return Response.json({
    signedIn: true,
    name: user.name,
    plan: user.plan,
    effectivePlan: user.effectivePlan,
    testerAccessEndsAt: user.testerAccessEndsAt,
    owner: isOwnerEmail(user.email),
  })
}
