import type { MetadataRoute } from 'next'
import { locales } from '@/lib/i18n/registry'
import { routePath } from '@/lib/i18n/routes'
import { getSiteUrl } from '@/lib/site-url'

const ROUTES = ['home', 'inspect', 'compare', 'report', 'benchmark'] as const

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl()
  const entries: MetadataRoute.Sitemap = []

  for (const route of ROUTES) {
    const languages = Object.fromEntries(
      locales.map((loc) => [loc, `${siteUrl}${routePath(loc, route)}`]),
    )
    for (const locale of locales) {
      entries.push({
        url: `${siteUrl}${routePath(locale, route)}`,
        changeFrequency: route === 'home' ? 'weekly' : 'monthly',
        priority: route === 'home' ? 1 : 0.8,
        alternates: { languages },
      })
    }
  }

  return entries
}
