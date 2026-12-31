import { readFileSync } from 'node:fs'
import { publicFreeInterpretPayload, redactFreeResultForClient } from '../lib/free-result-privacy.ts'
import type { FreeResult } from '../lib/types.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const full: FreeResult = {
  tier: 'free',
  title: 'Garden Gate and a Lamp',
  symbols: [
    { name: 'Water', meaning: 'Cleansing' },
    { name: 'SecretGate', meaning: 'Hidden meaning alpha' },
    { name: 'SecretLamp', meaning: 'Hidden meaning beta' },
  ],
}

const originalJson = JSON.stringify(full)
const redacted = redactFreeResultForClient(full)
const publicJson = JSON.stringify(redacted)

assert(JSON.stringify(full) === originalJson, 'Redacting a free mapping must not change the stored result')
assert(redacted.title === full.title, 'The free mapping title must stay visible')
assert(redacted.symbols.length === full.symbols.length, 'Free mappings must keep the same number of symbol cards')
assert(redacted.symbols[0]?.name === 'Water', 'The first free symbol name must stay readable')
assert(redacted.symbols[0]?.meaning === 'Cleansing', 'The first free symbol meaning must stay readable')
assert(publicJson.includes('Water') && publicJson.includes('Cleansing'), 'Card #1 real text must reach the client')
assert(!publicJson.includes('SecretGate'), 'Later free symbol names must not reach the client')
assert(!publicJson.includes('SecretLamp'), 'Later free symbol names must not reach the client')
assert(!publicJson.includes('Hidden meaning alpha'), 'Later free symbol meanings must not reach the client')
assert(!publicJson.includes('Hidden meaning beta'), 'Later free symbol meanings must not reach the client')

const oneCard = redactFreeResultForClient({
  tier: 'free',
  title: 'Single Symbol',
  symbols: [{ name: 'River', meaning: 'Possible passage' }],
})
assert(oneCard.symbols.length === 1, 'A one-card free mapping must keep that card')
assert(oneCard.symbols[0]?.name === 'River' && oneCard.symbols[0]?.meaning === 'Possible passage', 'A one-card free mapping must keep the real first card')

const publicPayload = publicFreeInterpretPayload({ result: full, dreamDate: '2026-12-31' })
const payloadJson = JSON.stringify(publicPayload)
assert(payloadJson.includes('Water') && payloadJson.includes('Cleansing'), 'The public free payload must include card #1')
assert(!payloadJson.includes('SecretGate') && !payloadJson.includes('Hidden meaning alpha'), 'The public free payload must hide later cards')

const seekerPayload = publicFreeInterpretPayload({
  result: { tier: 'seeker', title: 'Paid', symbols: [{ name: 'SecretGate', meaning: 'Hidden meaning alpha' }] },
})
assert(JSON.stringify(seekerPayload).includes('SecretGate'), 'Paid mapping payloads must stay unchanged')

const routeSource = readFileSync(new URL('../app/api/interpret/route.ts', import.meta.url), 'utf8')
assert(routeSource.includes('toPublic: publicFreeInterpretPayload'), 'The free interpret API must redact later symbol cards before responding')
assert(routeSource.includes('writeIdempotentResponse(idemKey, payload)'), 'The server must keep the full free mapping in the idempotency cache')

const viewSource = readFileSync(new URL('../components/owner/ResultViews.tsx', import.meta.url), 'utf8')
assert(viewSource.includes('redactFreeResultForClient'), 'The free result view must render the redacted mapping')
assert(viewSource.includes('For a complete review, subscribe to Seeker or Disciple.'), 'The free result view must show the subscribe callout')
assert(viewSource.includes('href="/page2"'), 'The free result callout must link to the plans page')
const freeView = viewSource.slice(viewSource.indexOf('function FreeSubscribeCallout'), viewSource.indexOf('function SourceLink'))
assert(!/\breading\b/i.test(freeView) && !/\binterpretation\b/i.test(freeView), 'Free result copy must use mapping wording')

console.log('Free mappings send only the first symbol card to the client')
