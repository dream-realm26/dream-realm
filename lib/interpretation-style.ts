/**
 * Interpretation tone and wording rules.
 *
 * Edit this file to change how every dream reading is written.
 * Free, Seeker, Disciple, and the $20 one-time report all import
 * these lists. Do not copy the phrases into other files.
 *
 * A non-developer can update the arrays and sentences below.
 * Keep each phrase on its own line, inside quotes, with a comma
 * at the end.
 */

/** Words and phrases the interpreter should prefer. */
export const PREFERRED_TENTATIVE_PHRASES = [
  'possibly',
  'maybe',
  'this may suggest',
  'it could point to',
  'some may see this as',
]

/**
 * Directive or counseling phrases the interpreter must not use.
 * Add a new banned phrase here if a reading starts sounding like advice.
 */
export const BANNED_DIRECTIVE_PHRASES = [
  'be open to',
  'consider',
  'you should',
  'you are being positioned to',
  'embrace',
  'step into',
  'you are called to',
  'this is your calling',
  'your destiny',
  'take this step',
  'you need to',
  'you must',
]

/** Roles the interpreter must not take. */
export const FORBIDDEN_ROLES = [
  'counselor',
  'pastor',
  'therapist',
  'spiritual authority',
]

/**
 * Where guidance would normally appear, use this gentle encouragement
 * instead of advice. Keep it tentative.
 */
export const PRAYER_AND_COUNSEL_ENCOURAGEMENT =
  'The person may pray about this and seek biblical and spiritual counsel, for example from Scripture, a pastor, or trusted spiritual mentors, for their own discernment.'

/** Short field descriptions used by the structured reading schemas. */
export const INTERPRETATION_FIELD_DESCRIPTIONS = {
  meaning:
    'A short possible symbolic meaning, framed tentatively. Not advice or an instruction.',
  overview:
    'One paragraph of possible biblical meanings, framed tentatively for reflection. Not advice, guidance, or action steps.',
  possibilities:
    'Short possible meanings, framed tentatively. Not advice or instructions.',
  interpretation:
    'Two short paragraphs of tentative reflection on possible meanings. Reflections and prayer prompts only. Not advice, counseling, or action steps.',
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
 * The full tone block inserted into every interpretation system prompt.
 * Edit the arrays and sentences above; this function only joins them.
 */
export function interpretationStyleRules(): string {
  return `TONE AND WORDING — FIRM RULE:
Never write in a way that sounds like advice, directives, or counseling.
Do not act as a ${joinWithOr(FORBIDDEN_ROLES)}.
Do not tell the person what to do, feel, become, or how to act.
Do not make declarations about the person's calling, destiny, or future.
Use tentative, possibility language throughout, such as: ${quotedList(PREFERRED_TENTATIVE_PHRASES)}.
Do not use imperatives or coaching phrases such as: ${quotedList(BANNED_DIRECTIVE_PHRASES)}.
Keep Scripture references and symbolic meanings, but frame every meaning as a possible reading.
Where guidance would naturally appear, do not give it. Instead: ${PRAYER_AND_COUNSEL_ENCOURAGEMENT}
Before finalizing, rewrite any sentence that reads as a directive, recommendation, or counseling into tentative possibility language.`
}
