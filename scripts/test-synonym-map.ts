import { canonicalSymbolName } from '../lib/patterns.ts'
import { interpretationStyleRules, SPLIT_SYMBOL_RULE } from '../lib/interpretation-style.ts'
import { biblicalLinkForSymbol, biblicalVersesForSymbol } from '../lib/symbol-bible.ts'
import { splitWordStudyNote } from '../lib/symbol-synonyms.ts'
import { applyApprovedSynonymSplits, defaultSynonymMap, validateSynonymMap } from '../lib/synonym-map.ts'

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

assert(canonicalSymbolName('Door') === 'Door', 'Door must stay Door')
assert(canonicalSymbolName('Gate') === 'Gate', 'Gate must stay Gate')
assert(canonicalSymbolName('Gateway') === 'Gate', 'Gateway must become Gate')
assert(canonicalSymbolName('Mountain') === 'Mountain', 'Mountain must stay Mountain')
assert(canonicalSymbolName('Hill') === 'Hill', 'Hill must stay Hill')
assert(canonicalSymbolName('Stone') === 'Stone', 'Stone must stay Stone')
assert(canonicalSymbolName('Rock') === 'Rock', 'Rock must stay Rock')
assert(canonicalSymbolName('Crown') === 'Crown', 'Crown must stay Crown')
assert(canonicalSymbolName('Diadem') === 'Diadem', 'Diadem must stay Diadem')
assert(canonicalSymbolName('Root') === 'Root', 'Root must stay Root')
assert(canonicalSymbolName('Uproot') === 'Uproot', 'Uproot must stay Uproot')
assert(canonicalSymbolName('Chariot') === 'Chariot', 'Chariot must stay Chariot')
assert(canonicalSymbolName('Car') === 'Cart/Wagon', 'Car must become Cart/Wagon')
assert(canonicalSymbolName('Truck') === 'Cart/Wagon', 'Truck must become Cart/Wagon')
assert(canonicalSymbolName('Cart') === 'Cart/Wagon', 'Cart must become Cart/Wagon')
assert(canonicalSymbolName('Wagon') === 'Cart/Wagon', 'Wagon must become Cart/Wagon')
assert(canonicalSymbolName('Robe') === 'Robe', 'Robe must stay Robe')
assert(canonicalSymbolName('Suit') === 'Garment', 'Suit must stay with Garment')
assert(canonicalSymbolName('Answer') === 'Answer', 'Answer must stay Answer')
assert(canonicalSymbolName('Reply') === 'Answer', 'Reply must stay with Answer')
assert(canonicalSymbolName('House') === 'House', 'House must stay merged')
assert(canonicalSymbolName('Home') === 'House', 'Home must stay with House')
assert(canonicalSymbolName('Path') === 'Path', 'Path must stay merged')
assert(canonicalSymbolName('Serpent') === 'Serpent', 'Serpent must stay merged')
assert(canonicalSymbolName('Snake') === 'Serpent', 'Snake must stay with Serpent')
assert(canonicalSymbolName('Kid') === 'Child', 'Kid must stay mapped to Child')
assert(canonicalSymbolName('Answering') === 'Answer', 'Answering must become Answer')
assert(canonicalSymbolName('Not answering') === 'Answer', 'Not answering must become Answer')
assert(canonicalSymbolName('Quiet') === 'Silence', 'Quiet must stay with Silence')
assert(canonicalSymbolName('Withheld') === 'Silence', 'Withheld must stay with Silence')

assert(biblicalLinkForSymbol('Gate')?.reference === 'Genesis 22:17', 'Gate must link to Genesis 22:17')
assert(biblicalLinkForSymbol('Hill')?.reference === 'Genesis 7:19', 'Hill must link to Genesis 7:19')
assert(biblicalLinkForSymbol('Rock')?.reference === 'Exodus 17:6', 'Rock must link to Exodus 17:6')
assert(biblicalLinkForSymbol('Diadem')?.reference === 'Isaiah 62:3', 'Diadem must link to Isaiah 62:3')
assert(biblicalLinkForSymbol('Uproot')?.reference === 'Matthew 15:13', 'Uproot must link to Matthew 15:13')
assert(biblicalLinkForSymbol('Chariot')?.reference === 'Genesis 41:43', 'Chariot must link to Genesis 41:43')
assert(biblicalLinkForSymbol('Cart/Wagon')?.reference === 'Genesis 45:19', 'Cart/Wagon must link to Genesis 45:19')
assert(biblicalLinkForSymbol('Robe')?.reference === 'Exodus 28:4', 'Robe must link to Exodus 28:4')
assert(biblicalLinkForSymbol('Door')?.reference === 'Genesis 4:7', 'Door must still link to Genesis 4:7')
assert(biblicalLinkForSymbol('Child')?.reference === 'Isaiah 9:6', 'Child must link to Isaiah 9:6')

const childVerses = biblicalVersesForSymbol('Kid')
assert(childVerses?.symbol === 'Child', 'Kid must open the Child verse list')
assert(childVerses?.verses.some((verse) => verse.reference === 'Isaiah 9:6'), 'Child verses must include Isaiah 9:6')
assert(
  childVerses?.verses.every((verse) => /\bchild|\bchildren|\bchild's/i.test(verse.text) || !/\bkids?\b/i.test(verse.text)),
  'A kid match must not add young-goat verses that do not also contain child',
)
assert(
  !childVerses?.verses.some((verse) => verse.reference === 'Genesis 27:9'),
  'Genesis 27:9 must not appear for a child dream',
)
assert(
  !childVerses?.verses.some((verse) => verse.reference === 'Genesis 37:31'),
  'Genesis 37:31 must not appear for a child dream',
)

const oldMap = {
  groups: [
    { canonical: 'Vehicle', variants: ['vehicle', 'car', 'chariot', 'truck', 'owner-van'] },
    { canonical: 'Door', variants: ['door', 'gate', 'gateway', 'owner-portal'] },
    { canonical: 'Silence', variants: ['silence', 'quiet', 'answering', 'not answering'] },
    { canonical: 'Answer', variants: ['answer', 'reply', 'response'] },
    { canonical: 'Child', variants: ['child', 'kid'] },
    { canonical: 'House', variants: ['house', 'home', 'owner-cottage'] },
  ],
  priority: ['Vehicle', 'Door', 'Silence', 'Answer', 'Child', 'House'],
}
const migrated = applyApprovedSynonymSplits(oldMap)
assert(migrated.changed, 'An old stored map must receive the approved splits')
assert(validateSynonymMap(migrated.document) == null, 'The migrated map must stay valid')
assert(
  migrated.document.groups.find((group) => group.canonical === 'Cart/Wagon')?.variants.includes('owner-van'),
  'Owner words on Vehicle must stay with the cart group',
)
assert(
  migrated.document.groups.find((group) => group.canonical === 'Door')?.variants.includes('owner-portal'),
  'Owner words on Door must stay on Door',
)
assert(
  migrated.document.groups.find((group) => group.canonical === 'House')?.variants.includes('owner-cottage'),
  'Unrelated owner edits must stay',
)
assert(
  migrated.document.groups.find((group) => group.canonical === 'Gate')?.variants.includes('gate'),
  'Gate must be split out of Door',
)
assert(
  migrated.document.groups.find((group) => group.canonical === 'Chariot')?.variants.includes('chariot'),
  'Chariot must be split out of Vehicle',
)
assert(
  migrated.document.groups.find((group) => group.canonical === 'Answer')?.variants.includes('not answering'),
  'Not answering must move to Answer',
)

const style = interpretationStyleRules()
assert(style.includes(SPLIT_SYMBOL_RULE), 'The mapping prompt must include the split-symbol rule')
assert(style.includes('same original word'), 'The rule must say when words stay merged because they share an original word')
assert(style.includes('modern term for the same thing'), 'The rule must say when a modern term stays merged')
assert(style.includes('snake and serpent'), 'The merge examples must include snake and serpent')
assert(style.includes('car and truck with cart and wagon'), 'The merge examples must include car and truck')
assert(!style.toLowerCase().includes('interpretation') || style.includes('Never use'), 'Visible rule text must not call the result an interpretation')

const stoneNote = splitWordStudyNote('Stone')
assert(stoneNote.includes('Hebrew:'), 'Stone must show a Hebrew word-study line')
assert(stoneNote.includes('Greek:'), 'Stone must show a Greek word-study line')
assert(stoneNote.indexOf('Hebrew:') < stoneNote.indexOf('Greek:'), 'Hebrew must come before Greek')
assert(stoneNote.includes('eben (H68)'), 'Stone note must include eben H68')
assert(stoneNote.includes('petra (G4073)'), 'Stone note must include petra G4073')
assert(stoneNote.includes('may'), 'The word-study note must stay tentative')
assert(!splitWordStudyNote('Serpent'), 'Serpent and snake must stay merged with no note')
assert(!splitWordStudyNote('Sea'), 'Sea and ocean must stay merged with no note')
assert(!splitWordStudyNote('Infant'), 'Infant and baby must stay merged with no note')
assert(splitWordStudyNote('Cart/Wagon').includes('Hebrew:'), 'Cart/Wagon must show the chariot split note')
assert(
  seeded.groups.find((group) => group.canonical === 'Stone')?.wordStudy?.greek.some((entry) => entry.strongs === 'G4073'),
  'The seeded Stone group must store the Greek rock word',
)

console.log('Synonym map validation and split symbols passed')
