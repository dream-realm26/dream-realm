import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === '/dreams' || pathname === '/interpretations' || pathname === '/readings' || pathname === '/dream-interpretations') {
    const url = request.nextUrl.clone()
    url.pathname = '/dream-mapping'
    return NextResponse.redirect(url, 301)
  }
  if (pathname === '/testimonies') {
    const url = request.nextUrl.clone()
    url.pathname = '/shared-dreams'
    return NextResponse.redirect(url, 301)
  }
  const detail = pathname.match(/^\/interpretations\/([^/]+)$/)
  if (detail?.[1]) {
    const url = request.nextUrl.clone()
    url.pathname = `/dream-mapping/${detail[1]}`
    return NextResponse.redirect(url, 301)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/dreams', '/interpretations', '/interpretations/:id', '/readings', '/dream-interpretations', '/testimonies'],
}
