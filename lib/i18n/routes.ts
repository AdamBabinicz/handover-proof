import { isLocale, localeRegistry, type Locale } from './registry'
import type { SlugRoute } from './types'

export type RouteKey = 'home' | SlugRoute

export const ROUTE_ORDER: RouteKey[] = [
  'home',
  'inspect',
  'compare',
  'report',
  'benchmark',
]

const SLUG_ROUTES: SlugRoute[] = ['inspect', 'compare', 'report', 'benchmark']

/** Localized slug for a route, read from the locale registry's route-slug map. */
export function routeSlug(locale: Locale, route: SlugRoute): string {
  return localeRegistry[locale].slugs[route]
}

export function routePath(locale: Locale, route: RouteKey): string {
  return route === 'home'
    ? `/${locale}`
    : `/${locale}/${routeSlug(locale, route)}`
}

export function routePathWithQuery(
  locale: Locale,
  route: RouteKey,
  query: Record<string, string | undefined>,
): string {
  const base = routePath(locale, route)
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value)
  }
  const search = params.toString()
  return search ? `${base}?${search}` : base
}

/** Map URL segments after /[locale] back to a route key. */
export function resolveRoute(
  locale: Locale,
  segments: string[] | undefined,
): RouteKey | null {
  if (!segments || segments.length === 0) return 'home'
  if (segments.length > 1) return null
  const [slug] = segments
  const slugs = localeRegistry[locale].slugs
  const match = SLUG_ROUTES.find((route) => slugs[route] === slug)
  return match ?? null
}

/** Parse a pathname like /pl/porownanie into locale + route (for the switcher). */
export function parsePathname(
  pathname: string,
): { locale: Locale; route: RouteKey | null } | null {
  const [rawLocale, ...rest] = pathname.split('/').filter(Boolean)
  if (!rawLocale || !isLocale(rawLocale)) return null
  return { locale: rawLocale, route: resolveRoute(rawLocale, rest) }
}
