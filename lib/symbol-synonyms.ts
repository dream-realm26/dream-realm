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

export type SymbolSynonymGroup = {
  /** Short label shown on the site. */
  canonical: string
  /** Words and short labels that mean this same symbol. */
  variants: string[]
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
  { canonical: 'Vehicle', variants: ['vehicle', 'car', 'chariot', 'automobile', 'carriage', 'wagon', 'cart', 'truck'] },
  { canonical: 'Garment', variants: ['garment', 'garments', 'clothing', 'suit', 'robe', 'clothes', 'apparel', 'attire', 'business-like garments'] },
  { canonical: 'Fine Linen', variants: ['fine linen', 'fine-linen'] },
  { canonical: 'Silence', variants: ['silence', 'silent', 'quiet', 'withheld', 'answering', 'not answering', 'withheld reply'] },
  { canonical: 'Answer', variants: ['answer', 'reply', 'response'] },
  { canonical: 'Door', variants: ['door', 'gate', 'doorway', 'gateway', 'entrance'] },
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
  { canonical: 'Root', variants: ['root', 'roots', 'rooted', 'uproot', 'uproots', 'uprooted', 'uprooting'] },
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
  { canonical: 'Mountain', variants: ['mountain', 'hill'] },
  { canonical: 'Sea', variants: ['sea', 'ocean'] },
  { canonical: 'River', variants: ['river', 'stream'] },
  { canonical: 'Fire', variants: ['fire', 'flame', 'blaze'] },
  { canonical: 'Crown', variants: ['crown', 'diadem'] },
  { canonical: 'Key', variants: ['key', 'keys'] },
  { canonical: 'Book', variants: ['book', 'scroll'] },
  { canonical: 'Horse', variants: ['horse', 'steed'] },
  { canonical: 'Bird', variants: ['bird', 'birds'] },
  { canonical: 'Dove', variants: ['dove', 'doves'] },
  { canonical: 'Tree', variants: ['tree', 'trees'] },
  { canonical: 'Stone', variants: ['stone', 'rock'] },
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
  'Vehicle',
  'Fine Linen',
  'Garment',
  'Royal Blue',
  'Royal',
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
  'Stone',
  'Bread',
  'Wine',
  'Cup',
  'Crown',
  'Key',
  'Book',
  'Sword',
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
