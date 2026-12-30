import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === '/dreams' || pathname === '/interpretations') {
    const url = request.nextUrl.clone()
    url.pathname = '/readings'
    return NextResponse.redirect(url, 301)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/dreams', '/interpretations'],
}
