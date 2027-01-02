import { canonicalSymbolName } from '../lib/patterns.ts'
import { defaultSynonymMap, validateSynonymMap } from '../lib/synonym-map.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const seeded = defaultSynonymMap()
assert(validateSynonymMap(seeded) == null, 'The seeded synonym map must be valid')
assert(seeded.groups.some((group) => group.canonical === 'Dove'), 'The seed must include Dove')
assert(seeded.groups.some((group) => group.canonical === 'Cup'), 'The seed must include Cup')
assert(seeded.groups.some((group) => group.canonical === 'Lamp'), 'The seed must include Lamp')
assert(seeded.groups.some((group) => group.canonical === 'Wife'), 'The seed must include Wife')
assert(seeded.groups.some((group) => group.canonical === 'Husband'), 'The seed must include Husband')
assert(
  seeded.groups.find((group) => group.canonical === 'Angel')?.variants.includes('messenger'),
  'Angel must keep Messenger',
)

assert(
  validateSynonymMap({
    groups: [
      { canonical: 'Bird', variants: ['bird'] },
      { canonical: 'Dove', variants: ['bird'] },
    ],
    priority: ['Bird', 'Dove'],
  }) === 'The word "bird" is already in Bird.',
  'A word must not appear in two groups',
)

assert(
  validateSynonymMap({
    groups: [{ canonical: 'Bird', variants: [''] }],
    priority: ['Bird'],
  }) === 'Words cannot be blank.',
  'Blank words must be rejected',
)

assert(canonicalSymbolName('Dove') === 'Dove', 'Dove must not collapse into Bird')
assert(canonicalSymbolName('Cup') === 'Cup', 'Cup must not collapse into Wine')
console.log('Synonym map validation and split symbols passed')
