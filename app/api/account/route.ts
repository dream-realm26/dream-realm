import bcrypt from 'bcryptjs'
import { buildMemberDocx } from '@/lib/export-docx'
import { getCurrentUser } from '@/lib/session'
import { deleteUser, listDreams, listJournal, setMarketingOptIn, updateUser } from '@/lib/store'

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })

  let body: { action?: string; name?: string; currentPassword?: string; newPassword?: string; marketingOptIn?: boolean }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  if (body.action === 'profile') {
    await updateUser(user.id, { name: body.name?.trim() ?? '' })
    return Response.json({ ok: true })
  }

  if (body.action === 'password') {
    const current = body.currentPassword ?? ''
    const next = body.newPassword ?? ''
    if (next.length < 8) {
      return Response.json({ error: 'Please choose a password of at least 8 characters.' }, { status: 400 })
    }
    const ok = await bcrypt.compare(current, user.passwordHash)
    if (!ok) return Response.json({ error: 'The current password is not correct.' }, { status: 400 })
    await updateUser(user.id, { passwordHash: await bcrypt.hash(next, 10) })
    return Response.json({ ok: true })
  }

  if (body.action === 'marketing') {
    const updated = await setMarketingOptIn(user.id, body.marketingOptIn === true)
    return Response.json({
      ok: true,
      marketingOptIn: updated?.marketingOptIn ?? false,
    })
  }

  if (body.action === 'delete') {
    await deleteUser(user.id)
    return Response.json({ ok: true })
  }

  return Response.json({ error: 'Unknown action.' }, { status: 400 })
}

export async function GET(req: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })
  const [dreams, journal] = await Promise.all([listDreams(user.id), listJournal(user.id)])
  const format = new URL(req.url).searchParams.get('format')?.trim().toLowerCase() ?? 'docx'
  if (format === 'json') {
    return Response.json({
      email: user.email,
      name: user.name,
      plan: user.plan,
      dreams,
      journal,
    })
  }
  const bytes = buildMemberDocx({
    email: user.email,
    name: user.name,
    dreams,
    journal,
  })
  return new Response(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': 'attachment; filename="dream-realm-data.docx"',
    },
  })
}
