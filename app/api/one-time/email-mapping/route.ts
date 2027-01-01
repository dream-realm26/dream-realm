import { cookies } from 'next/headers'
import { EMAIL_UNAVAILABLE_MESSAGE, MAPPING_EMAIL_BODY_MAX_BYTES } from '@/lib/one-time-mapping'
import { mappingEmailAvailable, requestOneTimeMappingEmail } from '@/lib/one-time-email'
import { clientIp } from '@/lib/request'
import { getOneTimePassBySession } from '@/lib/store'

export async function GET() {
  return Response.json({ available: mappingEmailAvailable() })
}

export async function POST(req: Request) {
  const raw = await req.text()
  if (!raw.trim()) return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  if (Buffer.byteLength(raw, 'utf8') > MAPPING_EMAIL_BODY_MAX_BYTES) {
    return Response.json({ error: 'That mapping is too large to email. Please download the PDF instead.' }, { status: 413 })
  }

  let body: { email?: unknown; dream?: unknown; dreamDate?: unknown; createdAt?: unknown; result?: unknown }
  try {
    body = JSON.parse(raw) as typeof body
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const sessionId = (await cookies()).get('dream_realm_onetime')?.value
  if (!sessionId) return Response.json({ error: 'Please complete the $20 payment first.' }, { status: 402 })
  const pass = await getOneTimePassBySession(sessionId)
  if (!pass) return Response.json({ error: 'Please complete the $20 payment first.' }, { status: 402 })
  if (!pass.used) {
    return Response.json({ error: 'Please finish this Dream Mapping before emailing it.' }, { status: 409 })
  }

  if (!mappingEmailAvailable()) {
    return Response.json({ error: EMAIL_UNAVAILABLE_MESSAGE }, { status: 503 })
  }

  const result = await requestOneTimeMappingEmail({
    email: body.email,
    payload: {
      dream: body.dream,
      dreamDate: body.dreamDate,
      createdAt: body.createdAt,
      result: body.result,
    },
    sessionId,
    ip: clientIp(req),
  })
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status })
  return Response.json({ message: result.message })
}
