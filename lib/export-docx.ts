import { formatDay } from './format'
import { RESULT_NOUN_TITLE, RESULT_NOUN_TITLE_PLURAL } from './site-copy'
import { storyPlainText } from './story-mapping'
import type { DiscipleResult, DreamRecord, JournalRecord, SeekerResult } from './types'

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function paragraph(text: string, style?: 'Title' | 'Heading1' | 'Heading2'): string {
  const styleXml = style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''
  const lines = text.replace(/\r/g, '').split('\n')
  const runs = lines
    .map((line, index) => {
      const breakXml = index > 0 ? '<w:br/>' : ''
      return `${breakXml}<w:t xml:space="preserve">${xmlEscape(line)}</w:t>`
    })
    .join('')
  return `<w:p>${styleXml}<w:r>${runs}</w:r></w:p>`
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (let index = 0; index < bytes.length; index += 1) {
    crc ^= bytes[index] ?? 0
    for (let i = 0; i < 8; i += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function u16(value: number): Uint8Array {
  return Uint8Array.of(value & 0xff, (value >>> 8) & 0xff)
}

function u32(value: number): Uint8Array {
  return Uint8Array.of(value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff)
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0)
  const out = new Uint8Array(total)
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}

function zipStore(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const locals: Uint8Array[] = []
  const centrals: Uint8Array[] = []
  let offset = 0
  const encoder = new TextEncoder()

  for (const file of files) {
    const name = encoder.encode(file.name)
    const crc = crc32(file.data)
    const local = concat([
      u32(0x04034b50),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(file.data.length),
      u32(file.data.length),
      u16(name.length),
      u16(0),
      name,
      file.data,
    ])
    const central = concat([
      u32(0x02014b50),
      u16(20),
      u16(20),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(crc),
      u32(file.data.length),
      u32(file.data.length),
      u16(name.length),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(offset),
      name,
    ])
    locals.push(local)
    centrals.push(central)
    offset += local.length
  }

  const centralDir = concat(centrals)
  const end = concat([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(files.length),
    u16(files.length),
    u32(centralDir.length),
    u32(offset),
    u16(0),
  ])
  return concat([...locals, centralDir, end])
}

function mappingText(dream: DreamRecord): string {
  return storyPlainText(dream.result as SeekerResult | DiscipleResult)
}

export function buildMemberDocx(input: {
  email: string
  name: string
  dreams: DreamRecord[]
  journal: JournalRecord[]
}): Uint8Array {
  const encoder = new TextEncoder()
  const body: string[] = [
    paragraph('Dream Realm', 'Title'),
    paragraph(`Saved dreams, ${RESULT_NOUN_TITLE_PLURAL}, and journal entries`, 'Heading1'),
    paragraph(`Name: ${input.name || '—'}`, 'Heading2'),
    paragraph(`Email: ${input.email}`),
    paragraph(RESULT_NOUN_TITLE_PLURAL, 'Heading1'),
  ]

  if (!input.dreams.length) body.push(paragraph('No saved dream mappings.'))
  for (const dream of input.dreams) {
    body.push(paragraph(dream.title || 'Dream mapping', 'Heading2'))
    body.push(paragraph(`Dream date: ${formatDay(dream.dreamDate)}`))
    body.push(paragraph(`Plan: ${dream.tier === 'disciple' ? 'Disciple' : 'Seeker'}`))
    body.push(paragraph('Dream'))
    body.push(paragraph(dream.dreamText || '—'))
    body.push(paragraph(RESULT_NOUN_TITLE))
    body.push(paragraph(mappingText(dream) || '—'))
    const symbols = (dream.result.symbols ?? []).map((symbol) => symbol.name).filter(Boolean)
    if (symbols.length) body.push(paragraph(`Symbols: ${symbols.join(', ')}`))
    if (dream.unfoldNote.trim()) {
      body.push(paragraph('What actually happened'))
      body.push(paragraph(dream.unfoldNote.trim()))
    }
  }

  body.push(paragraph('Journal entries', 'Heading1'))
  if (!input.journal.length) body.push(paragraph('No journal entries.'))
  for (const entry of input.journal) {
    body.push(paragraph(entry.title || 'Journal entry', 'Heading2'))
    body.push(paragraph(`Entry date: ${formatDay(entry.entryDate)}`))
    if (entry.mood) body.push(paragraph(`Mood or tag: ${entry.mood}`))
    body.push(paragraph(entry.body || '—'))
  }

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${body.join('\n    ')}
    <w:sectPr/>
  </w:body>
</w:document>`

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>
</w:styles>`

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`

  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`

  const documentRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`

  return zipStore([
    { name: '[Content_Types].xml', data: encoder.encode(contentTypes) },
    { name: '_rels/.rels', data: encoder.encode(rels) },
    { name: 'word/document.xml', data: encoder.encode(documentXml) },
    { name: 'word/styles.xml', data: encoder.encode(stylesXml) },
    { name: 'word/_rels/document.xml.rels', data: encoder.encode(documentRels) },
  ])
}
