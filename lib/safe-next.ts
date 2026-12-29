const FALLBACK = '/dashboard'

function isSafeRelativePath(value: string): boolean {
  if (!value.startsWith('/')) return false
  if (value.startsWith('//') || value.startsWith('/\\')) return false
  if (value.includes('\\') || value.includes('://')) return false
  if (/[\u0000-\u001F\u007F]/.test(value)) return false
  return true
}

export function safeNextPath(value: string | null | undefined, fallback = FALLBACK): string {
  if (!value) return fallback

  const trimmed = value.trim()
  if (!isSafeRelativePath(trimmed)) return fallback

  try {
    const decoded = decodeURIComponent(trimmed)
    if (decoded !== trimmed && !isSafeRelativePath(decoded)) return fallback
  } catch {
    return fallback
  }

  return trimmed
}

export function signInHref(next: string): string {
  return `/sign-in?next=${encodeURIComponent(safeNextPath(next))}`
}

export function signUpHref(next: string | null | undefined): string {
  if (!next) return '/sign-up'
  return `/sign-up?next=${encodeURIComponent(safeNextPath(next))}`
}

export function pathWithQuery(
  pathname: string,
  searchParams?: Record<string, string | string[] | undefined>,
): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(searchParams ?? {})) {
    if (Array.isArray(value)) {
      for (const item of value) params.append(key, item)
    } else if (value != null) {
      params.set(key, value)
    }
  }
  const query = params.toString()
  return query ? `${pathname}?${query}` : pathname
}
