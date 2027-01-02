import { readFileSync } from 'node:fs'
import { mockInterpretDisciple } from '../lib/ai-mock.ts'
import { buildOneTimeMappingPdf } from '../lib/mapping-pdf.ts'
import {
  EMAIL_UNAVAILABLE_MESSAGE,
  ONE_TIME_NOT_SAVED_NOTICE,
  isValidEmailAddress,
  mappingEmailHtml,
  mappingPdfFilename,
  mappingPlainText,
  parseOneTimeMappingPayload,
} from '../lib/one-time-mapping.ts'
import { requestOneTimeMappingEmail } from '../lib/one-time-email.ts'
import { resetMemoryLimits } from '../lib/usage.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

resetMemoryLimits()

assert(isValidEmailAddress('guest@example.com'), 'A normal email address must be accepted')
assert(!isValidEmailAddress('not-an-email'), 'An invalid email address must be rejected')
assert(!isValidEmailAddress(''), 'An empty email address must be rejected')
assert(mappingPdfFilename('2026-04-12') === 'dream-mapping-2026-04-12.pdf', 'PDF filename must use the dream date')
assert(mappingPdfFilename(undefined, '2026-05-01T12:00:00.000Z') === 'dream-mapping-2026-05-01.pdf', 'PDF filename must fall back to the mapped date')

const result = await mockInterpretDisciple('one-time')
const payload = parseOneTimeMappingPayload({
  dream: 'I stood by water and then saw a light.',
  dreamDate: '2026-04-12',
  createdAt: '2026-04-13T08:00:00.000Z',
  result,
})
assert(payload, 'A one-time mapping payload must parse')

const text = mappingPlainText(payload)
const html = mappingEmailHtml(payload)
assert(text.includes('I stood by water and then saw a light.'), 'The emailed mapping must include the dream')
assert(text.includes('מַיִם') && text.includes('φῶς'), 'The emailed mapping must include Hebrew and Greek words')
assert(text.includes('The story of your dream'), 'The emailed mapping must include the story section')
assert(text.includes('Disclaimer'), 'The emailed mapping must include the disclaimer')
assert(text.includes(ONE_TIME_NOT_SAVED_NOTICE), 'The emailed mapping must say it is not saved on the site')
assert(!/dennis|eveland|owner@/i.test(text + html), 'The mapping email must not include a personal owner name or email')
assert(!html.includes('<script'), 'The mapping email HTML must stay escaped')

const sent: Array<{ to: string; subject: string; text: string; html: string }> = []
async function sendEmail(message: { to: string; subject: string; text: string; html: string }) {
  sent.push(message)
}

const testIp = `127.0.0.${Math.floor(Math.random() * 200) + 20}`
const invalid = await requestOneTimeMappingEmail({
  email: 'bad',
  payload,
  sessionId: `sess_test_${Date.now()}`,
  ip: testIp,
  sendEmail,
})
assert(!invalid.ok && invalid.status === 400, 'Invalid email must be rejected before sending')

const emailSession = `sess_test_${Date.now()}`
const first = await requestOneTimeMappingEmail({
  email: 'Guest@Example.com',
  payload,
  sessionId: emailSession,
  ip: testIp,
  sendEmail,
})
assert(first.ok, 'A valid one-time mapping email must send')
assert(sent.length === 1 && sent[0]?.to === 'guest@example.com', 'The mapping must be sent only to the customer address')
assert(sent[0]?.text.includes('Water'), 'The sent mapping must include symbol cards')

for (let i = 0; i < 2; i += 1) {
  const again = await requestOneTimeMappingEmail({
    email: 'guest@example.com',
    payload,
    sessionId: emailSession,
    ip: testIp,
    sendEmail,
  })
  assert(again.ok, 'A one-time result may be emailed a few times')
}
const limitSession = `sess_limit_${Date.now()}`
for (let i = 0; i < 3; i += 1) {
  const allowed = await requestOneTimeMappingEmail({
    email: 'guest@example.com',
    payload,
    sessionId: limitSession,
    ip: testIp,
    sendEmail,
  })
  assert(allowed.ok, 'A one-time result may be emailed a few times')
}
const limited = await requestOneTimeMappingEmail({
  email: 'guest@example.com',
  payload,
  sessionId: limitSession,
  ip: testIp,
  sendEmail,
})
assert(!limited.ok && limited.status === 429, 'Email sends must be rate-limited per result')

const previousKey = process.env.RESEND_API_KEY
delete process.env.RESEND_API_KEY
const unavailable = await requestOneTimeMappingEmail({
  email: 'guest@example.com',
  payload,
  sessionId: 'sess_other',
  ip: '10.0.0.2',
})
if (previousKey) process.env.RESEND_API_KEY = previousKey
assert(!unavailable.ok && unavailable.error === EMAIL_UNAVAILABLE_MESSAGE, 'Missing email setup must show a friendly message')

const fonts = {
  regular: new Uint8Array(readFileSync(new URL('../public/fonts/NotoSans-Regular.ttf', import.meta.url))),
  bold: new Uint8Array(readFileSync(new URL('../public/fonts/NotoSans-Bold.ttf', import.meta.url))),
  hebrew: new Uint8Array(readFileSync(new URL('../public/fonts/NotoSansHebrew-Regular.ttf', import.meta.url))),
}
const pdf = await buildOneTimeMappingPdf(payload, fonts)
assert(pdf.byteLength > 1000, 'The mapping PDF must contain data')
assert(String.fromCharCode(...pdf.slice(0, 4)) === '%PDF', 'The download must be a PDF file')

const pages = [
  '../app/free/page.tsx',
  '../app/seeker/page.tsx',
  '../app/disciple/page.tsx',
  '../app/one-time/page.tsx',
]
for (const page of pages) {
  const source = readFileSync(new URL(page, import.meta.url), 'utf8')
  assert(source.includes('DreamForm'), `${page} must use the shared dream mapping form`)
}
const progress = readFileSync(new URL('../components/owner/MappingProgress.tsx', import.meta.url), 'utf8')
assert(progress.includes('Studying your dream'), 'Progress copy must say studying, not reading')
assert(!/\breading\b/i.test(progress) && !/\binterpretation\b/i.test(progress), 'Progress copy must use mapping wording')
const keep = readFileSync(new URL('../components/owner/OneTimeKeepMapping.tsx', import.meta.url), 'utf8')
assert(keep.includes('Email my mapping'), 'The one-time result must offer Email my mapping')
assert(keep.includes('Download PDF'), 'The one-time result must offer a PDF download')
assert(keep.includes('ONE_TIME_NOT_SAVED_NOTICE'), 'The one-time keep box must say the mapping is not saved')
const resultViews = readFileSync(new URL('../components/owner/ResultViews.tsx', import.meta.url), 'utf8')
const discipleView = resultViews.slice(resultViews.indexOf('export function DiscipleResultView'), resultViews.indexOf('export function StoredResultLoader'))
assert((discipleView.match(/<OneTimeKeepNotice/g) || []).length === 1, 'The one-time result must show the not-saved notice once')

console.log('One-time email, PDF filename, rate limit, and mapping progress checks passed')
process.exit(0)
