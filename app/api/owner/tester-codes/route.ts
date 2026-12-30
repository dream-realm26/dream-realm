import { createId } from '@/lib/ids'
import { isOwnerEmail } from '@/lib/marketing'
import { getCurrentUser } from '@/lib/session'
import { createTesterCode, listTesterCodes, revokeTesterCode } from '@/lib/store'
import { generateTesterCode } from '@/lib/tester'

async function ownerUser() {
  const user = await getCurrentUser()
  if (!user || !isOwnerEmail(user.email)) return null
  return user
}

export async function GET() {
  if (!(await ownerUser())) return Response.json({ error: 'Not allowed.' }, { status: 403 })
  return Response.json({ codes: await listTesterCodes() })
}

export async function POST(req: Request) {
  if (!(await ownerUser())) return Response.json({ error: 'Not allowed.' }, { status: 403 })

  let body: { label?: unknown; maxRedemptions?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const label = typeof body.label === 'string' ? body.label.trim().slice(0, 80) : ''
  const maxRedemptions = body.maxRedemptions == null || body.maxRedemptions === '' ? 1 : Number(body.maxRedemptions)
  if (!Number.isInteger(maxRedemptions) || maxRedemptions < 1 || maxRedemptions > 500) {
    return Response.json({ error: 'Please choose a redemption limit from 1 to 500.' }, { status: 400 })
  }

  const code = await createTesterCode({
    id: createId('tcd_'),
    code: generateTesterCode(),
    label,
    maxRedemptions,
  })
  return Response.json({ code })
}

export async function DELETE(req: Request) {
  if (!(await ownerUser())) return Response.json({ error: 'Not allowed.' }, { status: 403 })

  let body: { id?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }
  const id = typeof body.id === 'string' ? body.id.trim() : ''
  if (!id) return Response.json({ error: 'Invalid request.' }, { status: 400 })
  const revoked = await revokeTesterCode(id)
  if (!revoked) return Response.json({ error: 'That code could not be found.' }, { status: 404 })
  return Response.json({ ok: true })
}
