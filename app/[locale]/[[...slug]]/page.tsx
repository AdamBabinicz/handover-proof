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
  const dictionary = localeRegistry[rawLocale].dictionary
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, routePath(locale, route)]),
  )

  return {
    title:
      route === 'home'
        ? { absolute: `${dictionary.brand.name} — ${dictionary.brand.tagline}` }
        : dictionary.nav[route],
    description: dictionary.meta.description,
    alternates: { languages },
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
