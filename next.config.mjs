const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://checkout.stripe.com https://js.stripe.com https://hooks.stripe.com https://billing.stripe.com",
  "form-action 'self' https://checkout.stripe.com https://billing.stripe.com",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join('; ')

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: {
    '/dream-mapping': ['./data/kjv-vpl.json.gz'],
    '/dream-mapping/page': ['./data/kjv-vpl.json.gz'],
    '/api/pattern-verses': ['./data/kjv-vpl.json.gz'],
    '/api/pattern-verses/route': ['./data/kjv-vpl.json.gz'],
    '/api/interpret': ['./data/kjv-vpl.json.gz'],
    '/api/interpret/route': ['./data/kjv-vpl.json.gz'],
    '/admin': ['./data/kjv-vpl.json.gz'],
    '/admin/page': ['./data/kjv-vpl.json.gz'],
    '/owner/symbol-synonyms': ['./data/kjv-vpl.json.gz'],
    '/owner/symbol-synonyms/page': ['./data/kjv-vpl.json.gz'],
    '/api/owner/symbol-synonyms': ['./data/kjv-vpl.json.gz'],
    '/api/owner/symbol-synonyms/route': ['./data/kjv-vpl.json.gz'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },
}

export default nextConfig
