import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { sessionPredatesPasswordChange } from './password-reset'
import { findUserByEmail, findUserById } from './store'

export function hasAuthSecret(): boolean {
  return Boolean(process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET)
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  session: { strategy: 'jwt' },
  pages: { signIn: '/sign-in' },
  providers: [
    CredentialsProvider({
      name: 'Email and password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim()
        const password = credentials?.password ?? ''
        if (!email || !password) return null
        const user = await findUserByEmail(email)
        if (!user) return null
        const ok = await bcrypt.compare(password, user.passwordHash)
        if (!ok) return null
        return { id: user.id, email: user.email, name: user.name }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id
        const dbUser = await findUserById(user.id)
        token.pwdAt = dbUser?.passwordChangedAt ?? null
        return token
      }
      if (!token.sub) return token
      const dbUser = await findUserById(token.sub)
      if (!dbUser || sessionPredatesPasswordChange(token.pwdAt as string | null | undefined, dbUser.passwordChangedAt)) {
        return {}
      }
      return token
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub
      }
      return session
    },
  },
}
