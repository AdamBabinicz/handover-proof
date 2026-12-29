import en from './en'
import pl from './pl'
import { applyLocaleTypography } from './typography'
import type { LocaleDictionary, SlugRoute } from './types'

export interface LocaleEntry {
  code: string
  nativeName: string
  shortName: string
  dictionary: LocaleDictionary
  slugs: Record<SlugRoute, string>
  dateLocale: string
}

export const DEFAULT_LOCALE = 'en'

/**
 * The single place a language is registered. Adding a locale = one dictionary
 * file + one entry here; routes, switcher and metadata pick it up automatically.
 */
export const localeRegistry = {
  en: {
    code: 'en',
    nativeName: 'English',
    shortName: 'EN',
    dictionary: en,
    slugs: {
      inspect: 'inspect',
      compare: 'compare',
      report: 'report',
      benchmark: 'benchmark',
    },
    dateLocale: 'en-GB',
  },
  pl: {
    code: 'pl',
    nativeName: 'Polski',
    shortName: 'PL',
    dictionary: pl,
    slugs: {
      inspect: 'inspekcja',
      compare: 'porownanie',
      report: 'raport',
      benchmark: 'benchmark',
    },
    dateLocale: 'pl-PL',
  },
} satisfies Record<string, LocaleEntry>

export type Locale = keyof typeof localeRegistry

export const locales = Object.keys(localeRegistry) as Locale[]

export function isLocale(value: string): value is Locale {
  return Object.prototype.hasOwnProperty.call(localeRegistry, value)
}

export function getLocaleEntry(locale: Locale): LocaleEntry {
  return localeRegistry[locale]
}

function localizeTypography<T>(value: T, locale: Locale): T {
  if (typeof value === 'string') {
    return applyLocaleTypography(value, locale) as T
  }
  if (Array.isArray(value)) {
    return value.map((item) => localizeTypography(item, locale)) as T
  }
  if (value !== null && typeof value === 'object') {
    const localized: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value)) {
      localized[key] = localizeTypography(item, locale)
    }
    return localized as T
  }
  return value
}

const localizedDictionaries = new Map<Locale, LocaleDictionary>()

/**
 * Dictionary for rendered UI copy: locale typography rules applied to every
 * string except `meta`, which feeds metadata and stays plain.
 */
export function getDictionary(locale: Locale): LocaleDictionary {
  const cached = localizedDictionaries.get(locale)
  if (cached) return cached

  const { meta, ...uiCopy } = localeRegistry[locale].dictionary
  const dictionary: LocaleDictionary = {
    ...localizeTypography(uiCopy, locale),
    meta,
  }
  localizedDictionaries.set(locale, dictionary)
  return dictionary
}
