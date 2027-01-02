import { isOwnerEmail } from '@/lib/marketing'
import { getCurrentUser } from '@/lib/session'
import { listTestimonies } from '@/lib/store'
import { reviewTestimony } from '@/lib/testimony-actions'

async function ownerUser() {
  const user = await getCurrentUser()
  if (!user || !isOwnerEmail(user.email)) return null
  return user
}

export async function GET() {
  if (!(await ownerUser())) return Response.json({ error: 'Not allowed.' }, { status: 403 })
  const testimonies = await listTestimonies()
  return Response.json({
    testimonies: testimonies.map((item) => ({
      id: item.id,
      displayName: item.displayName,
      displayChoice: item.displayChoice,
      dreamText: item.dreamText,
      interpretationExcerpt: item.interpretationExcerpt,
      whatHappened: item.whatHappened,
      matchRating: item.matchRating,
      dreamDate: item.dreamDate,
      readingDate: item.readingDate,
      status: item.status,
      createdAt: item.createdAt,
      reviewedAt: item.reviewedAt,
    })),
  })
}

export async function PATCH(req: Request) {
  if (!(await ownerUser())) return Response.json({ error: 'Not allowed.' }, { status: 403 })

  let body: { id?: unknown; action?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }
  const id = typeof body.id === 'string' ? body.id.trim() : ''
  const action = body.action
  if (!id || (action !== 'approve' && action !== 'reject' && action !== 'unpublish')) {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const result = await reviewTestimony(id, action)
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status })
  return Response.json({ testimony: { id: result.testimony.id, status: result.testimony.status } })
}
