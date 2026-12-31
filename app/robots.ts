import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/dashboard',
        '/dreams',
        '/interpretations',
        '/readings',
        '/dream-interpretations',
        '/dream-mapping',
        '/journal',
        '/scripture',
        '/account',
        '/seeker',
        '/disciple',
        '/interpret',
        '/free/result',
        '/one-time/result',
        '/one-time/success',
        '/owner',
        '/share',
        '/forgot-password',
        '/reset-password',
        '/api/',
      ],
    },
    sitemap: 'https://www.dream-realm.com/sitemap.xml',
    host: 'https://www.dream-realm.com',
  }
}
