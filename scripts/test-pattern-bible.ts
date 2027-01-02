import { canonicalSymbolKey, canonicalSymbolName, canonicalizeSymbols } from '../lib/patterns.ts'
import { kjvCorpusSize, kjvVerseByReference } from '../lib/kjv-corpus.ts'
import { biblicalLinkForSymbol, biblicalLinksForNames, biblicalVersesForSymbol } from '../lib/symbol-bible.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

assert(kjvCorpusSize() === 31102, 'The bundled King James text must contain the full verse set')

assert(canonicalSymbolName('Pull Up') === 'Pull', 'Pull Up must become Pull')
assert(canonicalSymbolName('Pulling Up') === 'Pull', 'Pulling Up must become Pull')
assert(canonicalSymbolKey('Pull Up') === canonicalSymbolKey('Pulling Up'), 'Pull Up and Pulling Up must share one key')
assert(canonicalSymbolName('Root') === 'Root', 'Root must stay Root')
assert(canonicalSymbolName('Uproot') === 'Uproot', 'Uproot must stay Uproot')
assert(canonicalSymbolName('Root / Uproot') === 'Uproot', 'A mixed Root / Uproot label follows Uproot priority')
assert(canonicalSymbolName('Walking') === 'Walk', 'Walking must become Walk')
assert(canonicalSymbolName('Reaping') === 'Reap', 'Reaping must become Reap')
assert(canonicalSymbolName('Serving') === 'Serve', 'Serving must become Serve')
assert(canonicalSymbolName('Colors') === 'Color', 'Colors must become Color')
assert(canonicalSymbolName('Fine Linen') === 'Fine Linen', 'Fine Linen must stay intact')
assert(canonicalSymbolName('Silence / Not answering') === 'Answer', 'Not answering must become Answer')
assert(canonicalSymbolName('Quiet') === 'Silence', 'Quiet must stay with Silence')
assert(canonicalSymbolName('Garment / suit') === 'Garment', 'Garment / suit must become Garment')
assert(canonicalSymbolName('Business-like Garments') === 'Garment', 'Business-like Garments must become Garment')

const merged = canonicalizeSymbols([
  { name: 'Pull Up', meaning: 'Drawn out' },
  { name: 'Pulling Up', meaning: 'Drawn out' },
])
assert(merged.length === 1 && merged[0]?.name === 'Pull', 'Pull word forms in one mapping must collapse to Pull')

const screenshotSymbols = [
  'Basket',
  'Colors',
  'Costly',
  'Fine Linen',
  'House',
  'Merchant',
  'Path',
  'Pull Up',
  'Pulling Up',
  'Reaping',
  'Root',
  'Uproot',
  'Royal',
  'Seat',
  'Serve',
  'Stolen',
  'Walking',
]

const expected: Record<string, string> = {
  Basket: 'Genesis 40:17',
  Color: 'Genesis 37:3',
  Costly: '1 Kings 5:17',
  'Fine Linen': 'Revelation 19:8',
  House: 'Genesis 7:1',
  Merchant: 'Matthew 13:45',
  Path: 'Psalm 16:11',
  Pull: 'Ezekiel 17:9',
  Reap: 'Galatians 6:7',
  Root: 'Isaiah 11:10',
  Uproot: 'Matthew 15:13',
  Royal: 'Esther 8:15',
  Seat: 'Psalm 1:1',
  Serve: 'Joshua 24:15',
  Stolen: 'Genesis 30:33',
  Walk: 'Genesis 5:24',
}

for (const raw of screenshotSymbols) {
  const name = canonicalSymbolName(raw)
  const link = biblicalLinkForSymbol(raw)
  assert(link, `${raw} must resolve to a verified King James verse`)
  const verse = kjvVerseByReference(link.reference)
  assert(verse, `${link.reference} must exist in the bundled King James text`)
  assert(verse.reference === link.reference, 'The displayed reference must match the bundled verse')
  assert(verse.text === link.quote, 'The displayed quote must be the bundled King James text')
  assert(link.reference === expected[name], `${raw} must resolve to ${expected[name]}, got ${link.reference}`)
}

const reap = biblicalLinkForSymbol('Reaping')
assert(reap?.quote.includes('reap'), 'Galatians 6:7 must contain reap')
const linen = biblicalLinkForSymbol('Fine Linen')
assert(linen?.quote.toLowerCase().includes('fine linen'), 'Revelation 19:8 must contain fine linen')

const linenVerses = biblicalVersesForSymbol('Fine Linen')
assert(linenVerses, 'Fine Linen must have a full King James verse list')
assert(linenVerses.symbol === 'Fine Linen', 'The verse list must use the canonical Fine Linen name')
assert(linenVerses.verses.length > 1, 'Fine Linen must match more than the primary card verse')
assert(linenVerses.verses.some((verse) => verse.reference === 'Revelation 19:8'), 'The Fine Linen list must include Revelation 19:8')
assert(
  linenVerses.verses.every((verse, index, list) => index === 0 || list[index - 1]!.reference !== verse.reference),
  'Fine Linen verses must not repeat',
)
assert(
  linenVerses.verses.every((verse) => verse.matches.length > 0),
  'Each Fine Linen verse must mark the matched word',
)
const linenAgain = biblicalVersesForSymbol('fine linen')
assert(linenAgain?.verses.length === linenVerses.verses.length, 'Fine Linen verse lookup must be cached by canonical name')
console.log(`Fine Linen verse count: ${linenVerses.verses.length}`)

assert(canonicalSymbolName('Dove') === 'Dove', 'Dove must stay its own symbol')
assert(canonicalSymbolName('Bird') === 'Bird', 'Bird must stay its own symbol')
assert(canonicalSymbolName('Cup') === 'Cup', 'Cup must stay its own symbol')
assert(canonicalSymbolName('Wine') === 'Wine', 'Wine must stay its own symbol')
assert(canonicalSymbolName('Lamp') === 'Lamp', 'Lamp must stay its own symbol')
assert(canonicalSymbolName('Light') === 'Light', 'Light must stay its own symbol')
assert(canonicalSymbolName('Wife') === 'Wife', 'Wife must stay its own symbol')
assert(canonicalSymbolName('Bride') === 'Bride', 'Bride must stay its own symbol')
assert(canonicalSymbolName('Husband') === 'Husband', 'Husband must stay its own symbol')
assert(canonicalSymbolName('Bridegroom') === 'Bridegroom', 'Bridegroom must stay its own symbol')
assert(canonicalSymbolName('Messenger') === 'Angel', 'Messenger must stay with Angel')
assert(biblicalLinkForSymbol('Dove')?.reference === 'Genesis 8:8', 'Dove must resolve to Genesis 8:8')
assert(biblicalLinkForSymbol('Cup')?.reference === 'Genesis 40:11', 'Cup must resolve to Genesis 40:11')
assert(biblicalLinkForSymbol('Lamp')?.reference === 'Genesis 15:17', 'Lamp must resolve to Genesis 15:17')
assert(biblicalLinkForSymbol('Wife')?.reference === 'Genesis 2:24', 'Wife must resolve to Genesis 2:24')
assert(biblicalLinkForSymbol('Husband')?.reference === 'Genesis 3:6', 'Husband must resolve to Genesis 3:6')
assert(biblicalLinkForSymbol('Bird')?.reference === 'Genesis 7:14', 'Bird must resolve to Genesis 7:14')

assert(biblicalLinkForSymbol('Smartphone') == null, 'A symbol with no King James match must stay unlinked')
assert(biblicalLinkForSymbol('Laptop') == null, 'A modern object with no King James match must stay unlinked')

const links = biblicalLinksForNames(['Walking', 'Smartphone', 'Reaping'])
assert(links.walk?.reference === 'Genesis 5:24', 'Walking must be keyed by the canonical Walk symbol')
assert(links.reap?.reference === 'Galatians 6:7', 'Reaping must be keyed by the canonical Reap symbol')
assert(!links.smartphone, 'Unlinked symbols must not receive a verse')

console.log('Pattern Bible links, word-form grouping, and unlinked symbols passed')
