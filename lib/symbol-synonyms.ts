/**
 * Easy-to-edit symbol synonym map.
 *
 * Each entry is one canonical symbol. The first word is the stored key.
 * Add or remove variant words on that same line. The site uses this file
 * when a Dream Mapping is saved and when Your Patterns is shown.
 *
 * A non-developer can edit the lists below. Keep each group on its own
 * line, with words in quotes, separated by commas.
 *
 * Parenthetical notes such as "(as the dream's car imagery)" are stripped
 * before matching. Slash labels such as "Car / chariot-like vehicle" are
 * matched against every word in the label.
 */

export type WordStudyEntry = {
  transliteration: string
  strongs: string
  meaning: string
}

export type SplitWordStudy = {
  related: string
  hebrew: WordStudyEntry[]
  greek: WordStudyEntry[]
}

export type SymbolSynonymGroup = {
  /** Short label shown on the site. */
  canonical: string
  /** Words and short labels that mean this same symbol. */
  variants: string[]
  /** Hebrew and Greek words for a split symbol. Omit when the group stays merged. */
  wordStudy?: SplitWordStudy
}

export type SynonymMapDocument = {
  groups: SymbolSynonymGroup[]
  priority: string[]
}

export type SynonymHistoryEntry = {
  id: string
  summary: string
  createdAt: string
  createdBy: string
  groups: SymbolSynonymGroup[]
  priority: string[]
}

export const SYMBOL_SYNONYM_GROUPS: SymbolSynonymGroup[] = [
  {
    canonical: 'Cart/Wagon',
    variants: ['cart', 'wagon', 'car', 'truck', 'vehicle', 'automobile', 'carriage'],
    wordStudy: {
      related: 'Chariot',
      hebrew: [
        { transliteration: 'agalah', strongs: 'H5699', meaning: 'a cart or wagon' },
        { transliteration: 'rekeb', strongs: 'H7393', meaning: 'a chariot' },
      ],
      greek: [
        { transliteration: 'rheda', strongs: 'G4480', meaning: 'a four-wheeled carriage' },
        { transliteration: 'harma', strongs: 'G716', meaning: 'a chariot' },
      ],
    },
  },
  {
    canonical: 'Chariot',
    variants: ['chariot', 'chariots'],
    wordStudy: {
      related: 'Cart/Wagon',
      hebrew: [
        { transliteration: 'rekeb', strongs: 'H7393', meaning: 'a chariot' },
        { transliteration: 'agalah', strongs: 'H5699', meaning: 'a cart or wagon' },
      ],
      greek: [
        { transliteration: 'harma', strongs: 'G716', meaning: 'a chariot' },
        { transliteration: 'rheda', strongs: 'G4480', meaning: 'a four-wheeled carriage' },
      ],
    },
  },
  {
    canonical: 'Garment',
    variants: ['garment', 'garments', 'clothing', 'suit', 'clothes', 'apparel', 'attire', 'business-like garments'],
    wordStudy: {
      related: 'Robe',
      hebrew: [
        { transliteration: 'beged', strongs: 'H899', meaning: 'a garment or clothing' },
        { transliteration: 'meil', strongs: 'H4598', meaning: 'a robe or outer garment' },
      ],
      greek: [
        { transliteration: 'himation', strongs: 'G2440', meaning: 'a garment or cloak' },
        { transliteration: 'stole', strongs: 'G4749', meaning: 'a long robe' },
      ],
    },
  },
  {
    canonical: 'Robe',
    variants: ['robe', 'robes'],
    wordStudy: {
      related: 'Garment',
      hebrew: [
        { transliteration: 'meil', strongs: 'H4598', meaning: 'a robe or outer garment' },
        { transliteration: 'beged', strongs: 'H899', meaning: 'a garment or clothing' },
      ],
      greek: [
        { transliteration: 'stole', strongs: 'G4749', meaning: 'a long robe' },
        { transliteration: 'himation', strongs: 'G2440', meaning: 'a garment or cloak' },
      ],
    },
  },
  { canonical: 'Fine Linen', variants: ['fine linen', 'fine-linen'] },
  { canonical: 'Silence', variants: ['silence', 'silent', 'quiet', 'withheld', 'withheld reply'] },
  { canonical: 'Answer', variants: ['answer', 'reply', 'response', 'answering', 'not answering'] },
  {
    canonical: 'Door',
    variants: ['door', 'doorway', 'entrance'],
    wordStudy: {
      related: 'Gate',
      hebrew: [
        { transliteration: 'deleth', strongs: 'H1817', meaning: 'a door' },
        { transliteration: 'shaar', strongs: 'H8179', meaning: 'a gate' },
      ],
      greek: [
        { transliteration: 'thyra', strongs: 'G2374', meaning: 'a door' },
        { transliteration: 'pyle', strongs: 'G4439', meaning: 'a gate' },
      ],
    },
  },
  {
    canonical: 'Gate',
    variants: ['gate', 'gateway'],
    wordStudy: {
      related: 'Door',
      hebrew: [
        { transliteration: 'shaar', strongs: 'H8179', meaning: 'a gate' },
        { transliteration: 'deleth', strongs: 'H1817', meaning: 'a door' },
      ],
      greek: [
        { transliteration: 'pyle', strongs: 'G4439', meaning: 'a gate' },
        { transliteration: 'thyra', strongs: 'G2374', meaning: 'a door' },
      ],
    },
  },
  { canonical: 'House', variants: ['house', 'home', 'dwelling', 'household'] },
  { canonical: 'Path', variants: ['path', 'road', 'way', 'pathway', 'trail'] },
  { canonical: 'Water', variants: ['water', 'waters'] },
  { canonical: 'Wheat', variants: ['wheat', 'grain'] },
  { canonical: 'Wisdom', variants: ['wisdom'] },
  { canonical: 'Silk', variants: ['silk'] },
  { canonical: 'Basket', variants: ['basket', 'baskets'] },
  { canonical: 'Color', variants: ['color', 'colors', 'colour', 'colours'] },
  { canonical: 'Costly', variants: ['costly'] },
  { canonical: 'Merchant', variants: ['merchant', 'merchants'] },
  { canonical: 'Pull', variants: ['pull', 'pulls', 'pulled', 'pulling', 'pull up', 'pulling up', 'pulled up'] },
  { canonical: 'Reap', variants: ['reap', 'reaps', 'reaped', 'reaping', 'reapeth'] },
  {
    canonical: 'Root',
    variants: ['root', 'roots', 'rooted'],
    wordStudy: {
      related: 'Uproot',
      hebrew: [
        { transliteration: 'shoresh', strongs: 'H8328', meaning: 'a root' },
        { transliteration: 'nathash', strongs: 'H5428', meaning: 'to uproot or pluck up' },
      ],
      greek: [
        { transliteration: 'rhiza', strongs: 'G4491', meaning: 'a root' },
        { transliteration: 'ekrizoo', strongs: 'G1610', meaning: 'to uproot' },
      ],
    },
  },
  {
    canonical: 'Uproot',
    variants: ['uproot', 'uproots', 'uprooted', 'uprooting', 'root up', 'rooted up'],
    wordStudy: {
      related: 'Root',
      hebrew: [
        { transliteration: 'nathash', strongs: 'H5428', meaning: 'to uproot or pluck up' },
        { transliteration: 'shoresh', strongs: 'H8328', meaning: 'a root' },
      ],
      greek: [
        { transliteration: 'ekrizoo', strongs: 'G1610', meaning: 'to uproot' },
        { transliteration: 'rhiza', strongs: 'G4491', meaning: 'a root' },
      ],
    },
  },
  { canonical: 'Royal', variants: ['royal'] },
  { canonical: 'Royal Blue', variants: ['royal blue'] },
  { canonical: 'Seat', variants: ['seat', 'seats'] },
  { canonical: 'Serve', variants: ['serve', 'serves', 'served', 'serving', 'serveth'] },
  { canonical: 'Stolen', variants: ['stolen', 'steal', 'steals', 'stealing'] },
  { canonical: 'Walk', variants: ['walk', 'walks', 'walked', 'walking', 'walketh', 'walkest'] },
  { canonical: 'Serpent', variants: ['serpent', 'snake'] },
  { canonical: 'Infant', variants: ['infant', 'baby'] },
  { canonical: 'Child', variants: ['child', 'kid'] },
  { canonical: 'Light', variants: ['light'] },
  { canonical: 'Lamp', variants: ['lamp', 'lamps'] },
  { canonical: 'Sword', variants: ['sword', 'blade'] },
  {
    canonical: 'Mountain',
    variants: ['mountain'],
    wordStudy: {
      related: 'Hill',
      hebrew: [
        { transliteration: 'har', strongs: 'H2022', meaning: 'a mountain' },
        { transliteration: 'gibah', strongs: 'H1389', meaning: 'a hill' },
      ],
      greek: [
        { transliteration: 'oros', strongs: 'G3735', meaning: 'a mountain' },
        { transliteration: 'bounos', strongs: 'G1015', meaning: 'a hill' },
      ],
    },
  },
  {
    canonical: 'Hill',
    variants: ['hill', 'hills'],
    wordStudy: {
      related: 'Mountain',
      hebrew: [
        { transliteration: 'gibah', strongs: 'H1389', meaning: 'a hill' },
        { transliteration: 'har', strongs: 'H2022', meaning: 'a mountain' },
      ],
      greek: [
        { transliteration: 'bounos', strongs: 'G1015', meaning: 'a hill' },
        { transliteration: 'oros', strongs: 'G3735', meaning: 'a mountain' },
      ],
    },
  },
  { canonical: 'Sea', variants: ['sea', 'ocean'] },
  { canonical: 'River', variants: ['river', 'stream'] },
  { canonical: 'Fire', variants: ['fire', 'flame', 'blaze'] },
  {
    canonical: 'Crown',
    variants: ['crown'],
    wordStudy: {
      related: 'Diadem',
      hebrew: [
        { transliteration: 'atarah', strongs: 'H5850', meaning: 'a crown' },
        { transliteration: 'tsaniph', strongs: 'H6797', meaning: 'a head-dress, rendered diadem' },
      ],
      greek: [
        { transliteration: 'stephanos', strongs: 'G4735', meaning: 'a crown or wreath' },
        { transliteration: 'diadema', strongs: 'G1238', meaning: 'a diadem' },
      ],
    },
  },
  {
    canonical: 'Diadem',
    variants: ['diadem'],
    wordStudy: {
      related: 'Crown',
      hebrew: [
        { transliteration: 'tsaniph', strongs: 'H6797', meaning: 'a head-dress, rendered diadem' },
        { transliteration: 'atarah', strongs: 'H5850', meaning: 'a crown' },
      ],
      greek: [
        { transliteration: 'diadema', strongs: 'G1238', meaning: 'a diadem' },
        { transliteration: 'stephanos', strongs: 'G4735', meaning: 'a crown or wreath' },
      ],
    },
  },
  { canonical: 'Key', variants: ['key', 'keys'] },
  { canonical: 'Book', variants: ['book', 'scroll'] },
  { canonical: 'Horse', variants: ['horse', 'steed'] },
  { canonical: 'Bird', variants: ['bird', 'birds'] },
  { canonical: 'Dove', variants: ['dove', 'doves'] },
  { canonical: 'Tree', variants: ['tree', 'trees'] },
  {
    canonical: 'Stone',
    variants: ['stone'],
    wordStudy: {
      related: 'Rock',
      hebrew: [
        { transliteration: 'eben', strongs: 'H68', meaning: 'a stone' },
        { transliteration: 'tsur', strongs: 'H6697', meaning: 'rock, cliff, used as a title for God' },
        { transliteration: 'sela', strongs: 'H5553', meaning: 'crag, cliff' },
      ],
      greek: [
        { transliteration: 'lithos', strongs: 'G3037', meaning: 'a stone' },
        { transliteration: 'petra', strongs: 'G4073', meaning: 'a rock mass, bedrock' },
      ],
    },
  },
  {
    canonical: 'Rock',
    variants: ['rock', 'rocks'],
    wordStudy: {
      related: 'Stone',
      hebrew: [
        { transliteration: 'tsur', strongs: 'H6697', meaning: 'rock, cliff, used as a title for God' },
        { transliteration: 'sela', strongs: 'H5553', meaning: 'crag, cliff' },
        { transliteration: 'eben', strongs: 'H68', meaning: 'a stone' },
      ],
      greek: [
        { transliteration: 'petra', strongs: 'G4073', meaning: 'a rock mass, bedrock' },
        { transliteration: 'lithos', strongs: 'G3037', meaning: 'a stone' },
      ],
    },
  },
  { canonical: 'Bread', variants: ['bread', 'loaf'] },
  { canonical: 'Wine', variants: ['wine'] },
  { canonical: 'Cup', variants: ['cup', 'cups'] },
  { canonical: 'Bride', variants: ['bride'] },
  { canonical: 'Wife', variants: ['wife', 'wives'] },
  { canonical: 'Bridegroom', variants: ['bridegroom'] },
  { canonical: 'Husband', variants: ['husband', 'husbands'] },
  { canonical: 'Angel', variants: ['angel', 'messenger'] },
]

/** If a label matches more than one group, the first match in this list wins. */
export const SYMBOL_GROUP_PRIORITY: string[] = [
  'Silence',
  'Chariot',
  'Cart/Wagon',
  'Fine Linen',
  'Robe',
  'Garment',
  'Royal Blue',
  'Royal',
  'Gate',
  'Door',
  'House',
  'Path',
  'Water',
  'Wheat',
  'Wisdom',
  'Silk',
  'Basket',
  'Color',
  'Costly',
  'Merchant',
  'Pull',
  'Reap',
  'Uproot',
  'Root',
  'Seat',
  'Serve',
  'Stolen',
  'Walk',
  'River',
  'Sea',
  'Light',
  'Lamp',
  'Fire',
  'Serpent',
  'Horse',
  'Bird',
  'Dove',
  'Tree',
  'Rock',
  'Stone',
  'Bread',
  'Wine',
  'Cup',
  'Diadem',
  'Crown',
  'Key',
  'Book',
  'Sword',
  'Hill',
  'Mountain',
  'Infant',
  'Child',
  'Bride',
  'Wife',
  'Bridegroom',
  'Husband',
  'Angel',
  'Answer',
]

export function synonymKey(canonical: string): string {
  return canonical.trim().toLowerCase()
}

function formatWordStudyLine(entries: WordStudyEntry[]): string {
  return entries
    .filter((entry) => entry.transliteration.trim() && entry.meaning.trim())
    .map((entry) => {
      const strongs = entry.strongs.trim() ? ` (${entry.strongs.trim()})` : ''
      return `${entry.transliteration.trim()}${strongs} ${entry.meaning.trim()}`
    })
    .join('; ')
}

/** Small word-study note for a split symbol. Empty when the group stays merged. */
export function formatSplitWordStudyNote(study: SplitWordStudy | undefined): string {
  if (!study) return ''
  const hebrew = formatWordStudyLine(study.hebrew)
  const greek = formatWordStudyLine(study.greek)
  if (!hebrew && !greek) return ''
  const lines = ['These related symbols may use different original words.']
  if (hebrew) lines.push(`Hebrew: ${hebrew}.`)
  if (greek) lines.push(`Greek: ${greek}.`)
  return lines.join(' ')
}

export function splitWordStudyNote(symbolName: string, groups: SymbolSynonymGroup[] = SYMBOL_SYNONYM_GROUPS): string {
  const key = symbolName.trim().toLowerCase()
  const group = groups.find((item) => item.canonical.toLowerCase() === key)
  return formatSplitWordStudyNote(group?.wordStudy)
}
