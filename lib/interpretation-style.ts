/**
 * Mapping tone and wording rules.
 *
 * Edit this file to change how every dream mapping is written.
 * Free, Seeker, Disciple, and the $20 one-time report all import
 * these lists. Do not copy the phrases into other files.
 *
 * A non-developer can update the arrays and sentences below.
 * Keep each phrase on its own line, inside quotes, with a comma
 * at the end.
 */

/** Words and phrases the mapper should prefer. */
export const PREFERRED_TENTATIVE_PHRASES = [
  'possibly',
  'maybe',
  'may suggest',
  'could suggest',
  'this may suggest',
  'it could point to',
  'some may see this as',
]

/**
 * Commands and directives aimed at the reader.
 * "don't" and "do not" are banned when they tell the reader what to do.
 */
export const BANNED_COMMAND_PHRASES = [
  'be open to',
  'consider',
  'you should',
  'you are being positioned to',
  'embrace',
  'step into',
  'take this step',
  'you need to',
  'you must',
  'emphasize this',
  'steward',
  'make sure',
  'be sure to',
  'try to',
  'remember to',
  "it's time to",
  "don't",
  'do not',
  'lean into',
]

/**
 * Speaking for God, or declaring calling, destiny, or a coming season.
 */
export const BANNED_CALLING_PHRASES = [
  'you are called to',
  'this is your calling',
  'your destiny',
  'a call to',
  'God is telling you',
  'God wants you to',
  'you are chosen',
  'you are anointed',
  'your purpose is',
  'this means you will',
  'a season of',
]

/**
 * Wording that states a meaning as fact.
 */
export const BANNED_CERTAINTY_PHRASES = [
  'underscores authority',
  'a new measure of responsibility',
  'this means',
  'this is a sign that',
  'this clearly means',
  'definitely',
  'certainly',
  'without a doubt',
  'this confirms',
  'this reveals that',
  'underscores',
  'signifies',
]

/**
 * Counseling or therapy language.
 * The approved prayer and biblical-counsel line below is still allowed.
 */
export const BANNED_COUNSELING_PHRASES = [
  'I encourage you',
  'I recommend',
  'my advice',
  'healing journey',
  'process your emotions',
  'set boundaries',
  'seek therapy',
  'professional help',
]

/**
 * All banned phrases, grouped above by category.
 * Add a new phrase to the matching category list.
 */
export const BANNED_DIRECTIVE_PHRASES = [
  ...BANNED_COMMAND_PHRASES,
  ...BANNED_CALLING_PHRASES,
  ...BANNED_CERTAINTY_PHRASES,
  ...BANNED_COUNSELING_PHRASES,
]

/**
 * Close variants of banned phrases. These are also forbidden,
 * even when the exact list item above does not appear.
 */
export const BANNED_PHRASE_VARIANTS = [
  'stewardship',
  'steward what',
  'emphasize',
  'Emphasize this',
]

/**
 * Fortune-telling wording to avoid in dream mappings.
 * Ordinary uses such as reading Scripture are still allowed.
 * The mapper must never call the dream result a reading.
 */
export const AVOIDED_FORTUNE_WORDS = ['reading', 'readings']

/**
 * Dream-result wording the mapper must never use.
 * The result is a Dream Mapping. Never call it an interpretation or a reading.
 * Scripture quotations may still keep the Bible's own words.
 */
export const AVOIDED_INTERPRETATION_WORDS = [
  'interpretation',
  'interpretations',
  'interpret',
  'interpreting',
  'open to multiple interpretations',
]

/** Kept for the schema test and any older imports. */
export const OVERLY_CERTAIN_PHRASES = BANNED_CERTAINTY_PHRASES

/** Roles the mapper must not take. */
export const FORBIDDEN_ROLES = [
  'counselor',
  'pastor',
  'therapist',
  'spiritual authority',
]

/**
 * Where guidance would normally appear, use this gentle encouragement
 * instead of advice. Keep it tentative. This line is allowed.
 */
export const PRAYER_AND_COUNSEL_ENCOURAGEMENT =
  'The person may pray about this and seek biblical and spiritual counsel, for example from Scripture, a pastor, or trusted spiritual mentors, for their own discernment.'

/** Title shown above the story section at the bottom of paid mapping results. */
export const STORY_SECTION_TITLE = 'The story of your dream (suggestions only)'

/** Older saved mappings keep this heading when they have no story paragraphs. */
export const LEGACY_POSSIBLE_MEANINGS_TITLE = 'Possible Meanings: Suggestions Only'

/** Closing line for the story section. Keep this wording. */
export const STORY_CLOSING =
  'These are only possibilities for prayerful reflection. Please bring them to the Lord and to trusted biblical counsel.'

/**
 * Standing rule for related symbol words.
 * Split only when Hebrew and Greek both use different original words.
 * Keep words merged, with no word-study note, in either of these cases:
 * 1. They are the same original word.
 * 2. One is just a modern term for the same thing.
 */
export const SPLIT_SYMBOL_RULE =
  'When two related words for a symbol use different original words in both Hebrew and Greek, keep them as separate symbols. The Dream Mapping must then include a note listing both sets of words with their meanings, with Hebrew first and Greek below it. Include Strong\'s numbers where available. Use tentative wording such as may or possibly. Example for Stone vs Rock: Hebrew: eben (H68) a stone; tsur (H6697) rock, cliff, used as a title for God; sela (H5553) crag, cliff. Greek: lithos (G3037) a stone; petra (G4073) a rock mass, bedrock. Keep words merged, with no word-study note, when they are the same original word, or when one is just a modern term for the same thing, for example snake and serpent, baby and infant, ocean and sea, or car and truck with cart and wagon. If a symbol group uses the same word in both languages, or the general scholarly consensus treats them as the same, keep it merged and add no note. Add the note whenever a dream uses one of these split symbols or a near-synonym.'

/** Short field descriptions used by the structured mapping schemas. */
export const INTERPRETATION_FIELD_DESCRIPTIONS = {
  meaning:
    'A short possible symbolic meaning, always hedged with tentative language. Never stated as fact. Not advice or an instruction.',
  overview:
    'The story of the dream in 3 to 5 short paragraphs of warm second-person prose. Walk scene by scene. Hedge every symbolic meaning. Weave in KJV Scripture quotes with references. End with the approved prayerful-reflection closing. Never stated as fact. Not advice, guidance, or action steps.',
  possibilities:
    'Short possible meanings, always hedged with tentative language. Never stated as fact. Not advice or instructions.',
  interpretation:
    'The story of the dream in 3 to 5 short paragraphs of warm second-person prose. Walk scene by scene. Every symbolic meaning must be hedged. Weave in KJV Scripture quotes with references. End with the approved prayerful-reflection closing. Reflections only. Not advice, counseling, action steps, or meta-instructions.',
  storyParagraphs:
    'Three to five short paragraphs that retell the dream scene by scene in warm second-person prose. Hedge every symbolic meaning. Use KJV quotes with references. Do not include Hebrew or Greek script, Strong\'s numbers, or transliterations. End the last paragraph with the approved closing line.',
  storyHighlights:
    'Key English symbol words as they appear in the story, each with the matching Hebrew or Greek word in original script only. Prefer Hebrew. Prefer the same original-language word as the symbol cards. Leave originalWord empty if unsure.',
}

function quotedList(items: string[]): string {
  return items.map((item) => `"${item}"`).join(', ')
}

function joinWithOr(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  if (items.length === 2) return `${items[0]} or ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, or ${items[items.length - 1]}`
}

/**
 * The full tone block inserted into every mapping system prompt.
 * Edit the arrays and sentences above; this function only joins them.
 */
export function interpretationStyleRules(): string {
  return `TONE AND WORDING — FIRM RULE:
Never write in a way that sounds like advice, directives, or counseling.
Do not act as a ${joinWithOr(FORBIDDEN_ROLES)}.
Do not tell the person what to do, feel, become, or how to act.
Do not make declarations about the person's calling, destiny, or future.
Use tentative, possibility language throughout, such as: ${quotedList(PREFERRED_TENTATIVE_PHRASES)}.
Do not use commands aimed at the reader, such as: ${quotedList(BANNED_COMMAND_PHRASES)}.
"don't" and "do not" are banned when they are aimed at the reader.
Do not speak for God or declare calling, destiny, or a coming season, such as: ${quotedList(BANNED_CALLING_PHRASES)}.
Never state a symbolic meaning as fact. Every symbolic meaning must be hedged with tentative language.
Do not use overly certain phrasing such as: ${quotedList(BANNED_CERTAINTY_PHRASES)}.
Do not use counseling or therapy language such as: ${quotedList(BANNED_COUNSELING_PHRASES)}.
Banned variants are also forbidden, including: ${quotedList(BANNED_PHRASE_VARIANTS)}.
Do not output meta-instructions or labels such as "Emphasize this" or "emphasize this".
Keep Scripture references and symbolic meanings, but frame every meaning as a possible mapping of biblical symbols.
Call the dream result a Dream Mapping or Dream Mappings. Never call it a ${quotedList(AVOIDED_FORTUNE_WORDS)}. Those words can sound like fortune-telling. Ordinary uses such as reading Scripture are allowed when the sentence is about reading the Bible, not about the dream result.
Never use ${quotedList(AVOIDED_INTERPRETATION_WORDS)} for the dream result. Do not say a dream is "open to multiple interpretations". Never call the result a reading.
Where guidance would naturally appear, do not give it. Instead: ${PRAYER_AND_COUNSEL_ENCOURAGEMENT}
This prayer and biblical-counsel encouragement is allowed.
Before finalizing, rewrite any sentence that reads as a directive, recommendation, counseling, unhedged certainty, or meta-instruction into tentative possibility language.
${SPLIT_SYMBOL_RULE}`
}

/**
 * Story-version rules for the Possible Meanings section on paid mappings.
 * Keep this in the mapping prompt. Do not copy it into other files.
 */
export function storyFormatRules(): string {
  return `STORY VERSION — FIRM RULE:
Write the Possible Meanings section as a story titled "${STORY_SECTION_TITLE}".
Use 3 to 5 short paragraphs of warm, plain second-person prose.
Walk through the dream scene by scene, with openings such as "Your dream opens with...", "Then the scene changes...", and "Finally...".
Weave in King James Version Scripture quotes with references.
Hedge every symbolic meaning with words such as ${quotedList(PREFERRED_TENTATIVE_PHRASES)}.
Do not put Hebrew or Greek script, Strong's numbers, or transliterations in the story paragraphs. The site will place the verified original-script word beside each highlighted English symbol.
In storyHighlights, list the key English symbol words as they appear in the story. For each one, give only the matching Hebrew or Greek word in original script. Prefer Hebrew over Greek. Prefer the same original-language word that belongs on the symbol card.
End the last paragraph with: "${STORY_CLOSING}"
Never sound like advice or counseling. Never use New Age language.
Never use ${quotedList(AVOIDED_INTERPRETATION_WORDS)} or ${quotedList(AVOIDED_FORTUNE_WORDS)} for the dream result. Call the result a Dream Mapping.`
}
