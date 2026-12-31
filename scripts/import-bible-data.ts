import { inflateRawSync } from 'node:zlib'
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { cleanVerseText, normalizeStrongs, stripMarkup } from '../lib/bible-refs.ts'
import {
  replaceCrossReferences,
  replaceKjvVerses,
  replaceLexicon,
  type CrossRefRow,
  type KjvVerseRow,
  type LexiconRow,
} from '../lib/bible-store.ts'

const KJV_ZIP = 'https://ebible.org/Scriptures/eng-kjv2006_vpl.zip'
const TBESH_URL =
  'https://raw.githubusercontent.com/STEPBible/STEPBible-Data/master/Lexicons/TBESH%20-%20Translators%20Brief%20lexicon%20of%20Extended%20Strongs%20for%20Hebrew%20-%20STEPBible.org%20CC%20BY.txt'
const TBESG_URL =
  'https://raw.githubusercontent.com/STEPBible/STEPBible-Data/master/Lexicons/TBESG%20-%20Translators%20Brief%20lexicon%20of%20Extended%20Strongs%20for%20Greek%20-%20STEPBible.org%20CC%20BY.txt'
const XREF_ZIP = 'https://a.openbible.info/data/cross-references.zip'

async function download(url: string): Promise<Buffer> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`)
  return Buffer.from(await response.arrayBuffer())
}

function unzipFirstText(zip: Buffer, suffix: string): string {
  let offset = 0
  while (offset + 30 <= zip.length) {
    if (zip.readUInt32LE(offset) !== 0x04034b50) break
    const method = zip.readUInt16LE(offset + 8)
    const compressedSize = zip.readUInt32LE(offset + 18)
    const nameLen = zip.readUInt16LE(offset + 26)
    const extraLen = zip.readUInt16LE(offset + 28)
    const name = zip.subarray(offset + 30, offset + 30 + nameLen).toString('utf8')
    const dataStart = offset + 30 + nameLen + extraLen
    const data = zip.subarray(dataStart, dataStart + compressedSize)
    offset = dataStart + compressedSize
    if (!name.endsWith(suffix) || name.endsWith('/')) continue
    if (method === 0) return data.toString('utf8')
    if (method === 8) return inflateRawSync(data).toString('utf8')
    throw new Error(`Unsupported zip compression for ${name}`)
  }
  throw new Error(`Could not find ${suffix} in the downloaded zip`)
}

function parseKjv(vpl: string): KjvVerseRow[] {
  const rows: KjvVerseRow[] = []
  for (const line of vpl.split(/\r?\n/)) {
    const match = line.match(/^(\S+)\s+(\d+):(\d+)\s+(.*)$/)
    if (!match) continue
    rows.push({
      bookCode: match[1],
      chapter: Number(match[2]),
      verse: Number(match[3]),
      text: cleanVerseText(match[4]),
    })
  }
  if (rows.length < 30000) throw new Error(`KJV import looked too small: ${rows.length} verses`)
  return rows
}

function parseLexicon(text: string, lang: 'he' | 'gr'): LexiconRow[] {
  const rows: LexiconRow[] = []
  for (const line of text.split(/\r?\n/)) {
    if (!/^[HG]\d/.test(line)) continue
    const fields = line.split('\t')
    if (fields.length < 8) continue
    const strongs = normalizeStrongs(fields[0] ?? '')
    if (!strongs) continue
    const dStrong = (fields[1] ?? '').replace(/\s*=.*$/, '').trim() || strongs
    rows.push({
      id: `${lang}:${dStrong}`,
      strongs,
      lang,
      lemma: (fields[3] ?? '').trim(),
      transliteration: (fields[4] ?? '').trim(),
      gloss: stripMarkup(fields[6] ?? ''),
      definition: stripMarkup(fields[7] ?? ''),
    })
  }
  if (rows.length < 1000) throw new Error(`Lexicon import looked too small: ${rows.length} rows`)
  return rows
}

function parseCrossReferences(text: string): CrossRefRow[] {
  const rows: CrossRefRow[] = []
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith('From Verse') || line.startsWith('#')) continue
    const [fromOsis, toOsis, votesRaw] = line.split('\t')
    const votes = Number(votesRaw)
    if (!fromOsis || !toOsis || !Number.isFinite(votes) || votes <= 0) continue
    rows.push({ fromOsis, toOsis, votes })
  }
  if (rows.length < 100000) throw new Error(`Cross-reference import looked too small: ${rows.length} rows`)
  return rows
}

async function main() {
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) {
    throw new Error('Set DATABASE_URL before running npm run import:bible')
  }

  const work = join(tmpdir(), 'dream-realm-bible-import')
  await mkdir(work, { recursive: true })

  console.log('Downloading KJV text from eBible.org...')
  const kjvZip = await download(KJV_ZIP)
  await writeFile(join(work, 'kjv.zip'), kjvZip)
  const kjvRows = parseKjv(unzipFirstText(kjvZip, '_vpl.txt'))
  console.log(`Importing ${kjvRows.length} KJV verses...`)
  await replaceKjvVerses(kjvRows)

  console.log('Downloading STEPBible TBESH and TBESG lexicons...')
  const [tbesh, tbesg] = await Promise.all([download(TBESH_URL), download(TBESG_URL)])
  const lexiconRows = [...parseLexicon(tbesh.toString('utf8'), 'he'), ...parseLexicon(tbesg.toString('utf8'), 'gr')]
  console.log(`Importing ${lexiconRows.length} lexicon entries...`)
  await replaceLexicon(lexiconRows)

  console.log('Downloading OpenBible.info cross-references...')
  const xrefZip = await download(XREF_ZIP)
  const xrefRows = parseCrossReferences(unzipFirstText(xrefZip, '.txt'))
  console.log(`Importing ${xrefRows.length} cross-references...`)
  await replaceCrossReferences(xrefRows)

  console.log('Bible backup import finished.')
  process.exit(0)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
