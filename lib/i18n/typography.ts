import type { Locale } from './registry'

const NBSP = '\u00A0'

interface LocaleTypographyConfig {
  /** Short words that must stay on the same line as the word that follows them. */
  orphanWords: readonly string[]
}

/**
 * Per-locale line-breaking rules for rendered UI copy. Register an entry when
 * a locale needs its own orphan handling; locales without one pass through
 * untouched. Add new locales here without touching any component.
 */
const localeTypography: Partial<Record<Locale, LocaleTypographyConfig>> = {
  pl: {
    orphanWords: [
      'a',
      'i',
      'o',
      'u',
      'w',
      'z',
      'do',
      'od',
      'na',
      'po',
      'we',
      'ze',
      'za',
      'ku',
      'by',
      'że',
      'bo',
      'to',
      'co',
      'lub',
      'czy',
      'dla',
      'bez',
      'nad',
      'pod',
      'przy',
      'nie',
    ],
  },
}

/**
 * Spans that must never be altered by orphan replacement: URLs, file names
 * and paths, uppercase codes (SHA-256, report IDs), and lowercase digests.
 */
const protectedTokenPattern = new RegExp(
  [
    String.raw`https?:\/\/\S+`,
    String.raw`\S*\.[A-Za-z0-9]{2,5}(?:\/\S*)?`,
    String.raw`\/\S+`,
    String.raw`\b[A-Z0-9]+(?:[-:][A-Z0-9]+)+\b`,
    String.raw`\b[0-9a-f]{2,}:[0-9a-f-]+\b`,
  ].join('|'),
  'g',
)

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const candidatePatterns = new Map<Locale, RegExp>()

function getOrphanPattern(locale: Locale): RegExp | null {
  const config = localeTypography[locale]
  if (!config || config.orphanWords.length === 0) return null

  let pattern = candidatePatterns.get(locale)
  if (!pattern) {
    const words = config.orphanWords.map(escapeRegExp).join('|')
    pattern = new RegExp(
      `(?<![\\p{L}\\p{N}_-])(?:${words}) (?=\\S)`,
      'giu',
    )
    candidatePatterns.set(locale, pattern)
  }
  return pattern
}

/**
 * Replace the regular space after a standalone locale orphan word with a
 * non-breaking space. Pure and idempotent; protected tokens are left intact.
 */
export function applyLocaleTypography(text: string, locale: Locale): string {
  const pattern = getOrphanPattern(locale)
  if (!pattern || text.length === 0) return text

  const protectedRanges: Array<{ start: number; end: number }> = []
  for (const match of text.matchAll(protectedTokenPattern)) {
    const start = match.index
    protectedRanges.push({ start, end: start + match[0].length })
  }
  const isProtectedAt = (index: number) =>
    protectedRanges.some((range) => index >= range.start && index < range.end)

  return text.replace(pattern, (match, offset: number) => {
    const nextTokenStart = offset + match.length
    if (isProtectedAt(offset) || isProtectedAt(nextTokenStart)) return match
    return `${match.slice(0, -1)}${NBSP}`
  })
}
