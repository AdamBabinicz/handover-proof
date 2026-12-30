'use client'

import Link from 'next/link'
import { Suspense } from 'react'
import { usePathname } from 'next/navigation'
import type { Locale } from '@/lib/i18n/registry'
import { parsePathname, routePath, ROUTE_ORDER } from '@/lib/i18n/routes'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { cn } from '@/lib/utils'
import { BrandMark } from './brand-mark'
import { LocaleSwitcher, LocaleSwitcherFallback } from './locale-switcher'
import { ThemeToggle } from './theme-toggle'

export function SiteHeader({
  locale,
  dictionary,
}: {
  locale: Locale
  dictionary: LocaleDictionary
}) {
  const pathname = usePathname()
  const activeRoute = parsePathname(pathname)?.route ?? null

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85 print:hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-3 px-4 sm:px-6">
        <Link
          href={routePath(locale, 'home')}
          className="order-1 flex min-h-14 items-center gap-2.5 rounded-md pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <BrandMark className="size-7 shrink-0" />
          <span className="flex flex-col leading-none">
            <span className="text-base font-semibold tracking-tight">
              {dictionary.brand.name}
            </span>
            <span className="mt-1 hidden font-mono text-[11px] uppercase tracking-wider text-muted-foreground lg:block">
              {dictionary.brand.tagline}
            </span>
          </span>
        </Link>

        <div className="order-2 ml-auto flex items-center gap-1.5 md:order-3 md:ml-2">
          <Suspense fallback={<LocaleSwitcherFallback locale={locale} dictionary={dictionary} />}>
            <LocaleSwitcher locale={locale} dictionary={dictionary} />
          </Suspense>
          <ThemeToggle dictionary={dictionary} />
        </div>

        <nav
          aria-label={dictionary.nav.label}
          className="order-3 -mx-4 flex w-[calc(100%+2rem)] flex-wrap items-center gap-1 border-t border-border px-4 py-1.5 md:order-2 md:mx-0 md:ml-auto md:w-auto md:flex-nowrap md:gap-0.5 md:border-t-0 md:px-0 md:py-0"
        >
          {ROUTE_ORDER.map((route) => {
            const active = activeRoute === route
            return (
              <Link
                key={route}
                href={routePath(locale, route)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 shrink-0 items-center rounded-sm px-2.5 font-mono text-[11px] uppercase tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3 sm:text-xs sm:tracking-wider',
                  active
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {dictionary.nav[route]}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export function SiteHeaderFallback() {
  return (
    <div
      aria-hidden="true"
      className="h-14 border-b border-border bg-background md:h-16"
    />
  )
}
