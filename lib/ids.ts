import { randomBytes } from 'crypto'

export function createId(prefix = ''): string {
  return `${prefix}${randomBytes(12).toString('hex')}`
}
