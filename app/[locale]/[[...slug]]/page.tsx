import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BenchmarkView } from '@/components/benchmark/benchmark-view'
import { CompareView } from '@/components/compare/compare-view'
import { HomeView } from '@/components/home/home-view'
import { InspectView } from '@/components/inspect/inspect-view'
import { ReportView } from '@/components/report/report-view'
import {
  getDictionary,
  isLocale,
  locales,
  localeRegistry,
  type Locale,
} from '@/lib/i18n/registry'
import { resolveRoute, routePath } from '@/lib/i18n/routes'
import { isNebiusConfigured } from '@/lib/nebius-client'
import { activeProfile, getSampleCase } from '@/lib/profiles'
import { buildSampleReport } from '@/lib/report'
import { OG_IMAGE_HEIGHT, OG_IMAGE_PATH, OG_IMAGE_WIDTH } from '@/lib/site-url'

export const dynamic = 'force-dynamic'

interface LocalePageProps {
  params: Promise<{ locale: string; slug?: string[] }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({
  params,
}: Pick<LocalePageProps, 'params'>): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params
  if (!isLocale(rawLocale)) return {}
  const route = resolveRoute(rawLocale, slug)
  if (!route) return {}
  const entry = localeRegistry[rawLocale]
  const dictionary = entry.dictionary
  const canonicalPath = routePath(rawLocale, route)
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, routePath(locale, route)]),
  )
  const fullTitle =
    route === 'home'
      ? `${dictionary.brand.name} — ${dictionary.brand.tagline}`
      : `${dictionary.nav[route]} · ${dictionary.brand.name}`

  return {
    title:
      route === 'home'
        ? { absolute: fullTitle }
        : dictionary.nav[route],
    description: dictionary.meta.description,
    alternates: { canonical: canonicalPath, languages },
    openGraph: {
      type: 'website',
      siteName: dictionary.brand.name,
      locale: entry.dateLocale.replace('-', '_'),
      title: fullTitle,
      description: dictionary.meta.description,
      url: canonicalPath,
      images: [
        {
          url: OG_IMAGE_PATH,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: dictionary.meta.description,
      images: [OG_IMAGE_PATH],
    },
  }
}

export default async function LocalePage({
  params,
  searchParams,
}: LocalePageProps) {
  const { locale: rawLocale, slug } = await params
  if (!isLocale(rawLocale)) notFound()
  const locale: Locale = rawLocale
  const route = resolveRoute(locale, slug)
  if (!route) notFound()

  const dictionary = getDictionary(locale)
  const profile = activeProfile

  switch (route) {
    case 'home':
      return (
        <HomeView locale={locale} dictionary={dictionary} profile={profile} />
      )

    case 'inspect':
      return (
        <InspectView
          locale={locale}
          dictionary={dictionary}
          profile={profile}
          liveModelAvailable={isNebiusConfigured()}
        />
      )

    case 'compare': {
      const query = await searchParams
      const requested = typeof query.case === 'string' ? query.case : undefined
      const sampleCase = getSampleCase(profile, requested)
      return (
        <CompareView
          locale={locale}
          dictionary={dictionary}
          profile={profile}
          initialCaseId={sampleCase.id}
          liveModelAvailable={isNebiusConfigured()}
        />
      )
    }

    case 'report': {
      const query = await searchParams
      const requested = typeof query.case === 'string' ? query.case : undefined
      const sampleCase = getSampleCase(profile, requested)
      return (
        <ReportView
          locale={locale}
          dictionary={dictionary}
          profile={profile}
          activeCaseId={sampleCase.id}
          report={buildSampleReport(sampleCase)}
        />
      )
    }

    case 'benchmark':
      return <BenchmarkView dictionary={dictionary} profile={profile} />
  }
}
