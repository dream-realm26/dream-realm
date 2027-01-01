import type { MetadataRoute } from 'next'

const BASE_URL = 'https://www.dream-realm.com'

// Public pages that render without an account. Member, checkout-result,
// and redirect-only routes are left out on purpose.
const PUBLIC_PATHS = ['/', '/about', '/help', '/shared-dreams', '/page2', '/free', '/one-time', '/sign-in', '/sign-up', '/privacy', '/terms'] as const

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({
    url: path === '/' ? BASE_URL : `${BASE_URL}${path}`,
    changeFrequency: path === '/' || path === '/page2' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path === '/page2' ? 0.9 : 0.7,
  }))
}
