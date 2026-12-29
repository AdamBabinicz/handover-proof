'use client'

import { useParams } from 'next/navigation'
import { ActionLink } from '@/components/shared/action'
import {
  DEFAULT_LOCALE,
  getDictionary,
  isLocale,
  type Locale,
} from '@/lib/i18n/registry'
import { routePath } from '@/lib/i18n/routes'

export default function LocaleNotFound() {
  const params = useParams<{ locale?: string }>()
  const locale: Locale =
    params?.locale && isLocale(params.locale) ? params.locale : DEFAULT_LOCALE
  const dictionary = getDictionary(locale)
  const copy = dictionary.notFound

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-start px-4 py-16 sm:px-6 sm:py-24">
      <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
        <span aria-hidden="true" className="h-px w-8 bg-border" />
        {copy.eyebrow}
      </p>
      <h1 className="mt-4 max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        {copy.title}
      </h1>
      <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground">
        {copy.body}
      </p>
      <ActionLink href={routePath(locale, 'home')} className="mt-7">
        {copy.cta}
      </ActionLink>
    </div>
  )
}
