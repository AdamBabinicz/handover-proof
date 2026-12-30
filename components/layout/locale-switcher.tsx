'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { localeRegistry, locales, type Locale } from '@/lib/i18n/registry'
import { parsePathname, routePath, routePathWithQuery } from '@/lib/i18n/routes'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { cn } from '@/lib/utils'

export function LocaleSwitcher({
  locale,
  dictionary,
}: {
  locale: Locale
  dictionary: LocaleDictionary
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const route = parsePathname(pathname)?.route ?? 'home'

  const query: Record<string, string | undefined> = {}
  searchParams.forEach((value, key) => {
    query[key] = value
  })

  return (
    <div
      role="group"
      aria-label={dictionary.language.switchLabel}
      className="flex items-center rounded-md border border-border p-0.5"
    >
      {locales.map((code) => {
        const active = code === locale
        const entry = localeRegistry[code]
        return (
          <Link
            key={code}
            href={routePathWithQuery(code, route, query)}
            hrefLang={code}
            lang={code}
            aria-current={active ? 'true' : undefined}
            className={cn(
              'inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-2 font-mono text-xs uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
              active
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <span aria-hidden="true">{entry.shortName}</span>
            <span className="sr-only">{entry.nativeName}</span>
          </Link>
        )
      })}
    </div>
  )
}

export function LocaleSwitcherFallback({
  locale,
  dictionary,
}: {
  locale: Locale
  dictionary: LocaleDictionary
}) {
  const pathname = usePathname()
  const route = parsePathname(pathname)?.route ?? 'home'

  return (
    <div
      role="group"
      aria-label={dictionary.language.switchLabel}
      className="flex items-center rounded-md border border-border p-0.5"
    >
      {locales.map((code) => {
        const active = code === locale
        const entry = localeRegistry[code]
        return (
          <Link
            key={code}
            href={routePath(code, route)}
            hrefLang={code}
            lang={code}
            aria-current={active ? 'true' : undefined}
            className={cn(
              'inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-2 font-mono text-xs uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
              active
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <span aria-hidden="true">{entry.shortName}</span>
            <span className="sr-only">{entry.nativeName}</span>
          </Link>
        )
      })}
    </div>
  )
}
