import { grapheCrossReferences, grapheLookupPassage, grapheLookupWord, grapheSearchScripture } from '../lib/bible-graphe.ts'
import { isKjvHeading } from '../lib/bible-refs.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const passage = await grapheLookupPassage('John 3:16')
assert(isKjvHeading(passage), `Live lookup_passage was not KJV: ${passage.split('\n')[0]}`)
assert(passage.includes('only begotten Son'), 'Live KJV John 3:16 text was missing')
assert(!passage.includes('one and only Son'), 'Live lookup returned BSB wording')
assert(!passage.includes('Hebrew / Greek Interlinear'), 'Live lookup must not include interlinear text')

const psalm = await grapheLookupPassage('Psalm 23:2')
assert(isKjvHeading(psalm), 'Live Psalm lookup was not KJV')
assert(psalm.includes('still waters'), 'Live KJV Psalm 23:2 text was missing')

const hebrew = await grapheLookupWord('H4325', 'he')
assert(hebrew.includes('H4325'), 'Live Hebrew Strong’s lookup failed')

const greek = await grapheLookupWord('G5457', 'gr')
assert(greek.includes('G5457'), 'Live Greek Strong’s lookup failed')

const xrefs = await grapheCrossReferences('John 3:16', 'all', 5)
assert(isKjvHeading(xrefs), 'Live cross-references were not KJV')

const search = await grapheSearchScripture('still waters', 'en', 'exact', 5)
assert(isKjvHeading(search), 'Live KJV search was not labeled KJV')
assert(/Psalms 23:2/.test(search), 'Live KJV search did not find Psalm 23:2')

console.log('Live Bible Graphe KJV lookups succeeded')
process.exit(0)
