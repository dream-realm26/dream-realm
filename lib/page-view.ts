export type DeviceType = 'phone' | 'tablet' | 'desktop'

const BOT_PATTERN = /bot|spider|crawl|slurp|bingpreview|facebookexternalhit|embedly|quora|pinterest|redditbot/i

export function isBotUserAgent(userAgent: string): boolean {
  return !userAgent.trim() || BOT_PATTERN.test(userAgent)
}

export function deviceFromUserAgent(userAgent: string): DeviceType {
  const value = userAgent.toLowerCase()
  if (/ipad|tablet|kindle|silk|playbook/.test(value) || (/android/.test(value) && !/mobile/.test(value))) {
    return 'tablet'
  }
  if (/mobi|iphone|ipod|android|phone/.test(value)) return 'phone'
  return 'desktop'
}

export function shouldSkipPageView(path: string): boolean {
  return (
    path.startsWith('/admin') ||
    path.startsWith('/owner') ||
    path.startsWith('/api') ||
    path.startsWith('/_next')
  )
}
