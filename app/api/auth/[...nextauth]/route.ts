import NextAuth from 'next-auth'
import { authOptions, hasAuthSecret } from '@/lib/auth'

const handler = NextAuth(authOptions)

async function guarded(req: Request, ctx: unknown) {
  if (!hasAuthSecret()) {
    return Response.json({ error: 'Sign-in is not set up yet.' }, { status: 503 })
  }
  return handler(req, ctx as never)
}

export { guarded as GET, guarded as POST }
