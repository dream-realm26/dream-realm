import { createHash } from 'crypto'
import { getAiLimits, payloadTooLargeMessage } from './limits'

export function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  const realIp = req.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp
  return 'unknown'
}

export function hashSubject(value: string): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 32)
}

export function idempotencyKey(parts: string[]): string {
  return createHash('sha256').update(parts.join('\n')).digest('hex')
}

export async function readJsonBody<T>(
  req: Request,
): Promise<{ ok: true; body: T } | { ok: false; response: Response }> {
  const limits = getAiLimits()
  const raw = await req.text()
  if (!raw.trim()) {
    return { ok: false, response: Response.json({ error: 'Invalid request body.' }, { status: 400 }) }
  }
  if (Buffer.byteLength(raw, 'utf8') > limits.requestBodyMaxBytes) {
    return { ok: false, response: Response.json({ error: payloadTooLargeMessage() }, { status: 413 }) }
  }
  try {
    return { ok: true, body: JSON.parse(raw) as T }
  } catch {
    return { ok: false, response: Response.json({ error: 'Invalid request body.' }, { status: 400 }) }
  }
}
