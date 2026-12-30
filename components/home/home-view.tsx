import { ArrowRight } from 'lucide-react'
import { ActionLink } from '@/components/shared/action'
import { HeroFigure } from '@/components/home/hero-figure'
import { SampleCaseGrid } from '@/components/home/sample-case-grid'
import { PreviewNotice } from '@/components/shared/preview-notice'
import type { Locale } from '@/lib/i18n/registry'
import { routePath, routePathWithQuery } from '@/lib/i18n/routes'
import type { LocaleDictionary } from '@/lib/i18n/types'
import type { InspectionProfile } from '@/lib/types'

export function HomeView({
  locale,
  dictionary,
  profile,
}: {
  locale: Locale
  dictionary: LocaleDictionary
  profile: InspectionProfile
}) {
  const heroCase = profile.sampleCases[0]

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <section className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-20">
        <div>
          <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground sm:gap-3 sm:text-xs sm:tracking-widest">
            <span aria-hidden="true" className="h-px w-6 shrink-0 bg-border sm:w-8" />
            {dictionary.home.eyebrow}
          </p>
          <h1 className="mt-4 max-w-xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            {dictionary.home.headline}
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {dictionary.home.lead}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ActionLink href={routePath(locale, 'inspect')}>
              {dictionary.home.ctaPrimary}
              <ArrowRight aria-hidden="true" className="size-4" />
            </ActionLink>
            <ActionLink
              variant="secondary"
              href={routePathWithQuery(locale, 'compare', {
                case: heroCase.id,
              })}
            >
              {dictionary.home.ctaSecondary}
            </ActionLink>
          </div>
          <p className="mt-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {dictionary.common.previewBadge}
          </p>
        </div>
        <HeroFigure sampleCase={heroCase} dictionary={dictionary} />
      </section>

      <section
        aria-labelledby="protocol-title"
        className="border-t border-border py-12 sm:py-16"
      >
        <div className="max-w-2xl">
          <h2
            id="protocol-title"
            className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            {dictionary.home.protocolTitle}
          </h2>
          <p className="mt-3 text-pretty text-base leading-relaxed text-muted-foreground">
            {dictionary.home.protocolLead}
          </p>
        </div>
        <ol className="mt-8 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
          {dictionary.home.steps.map((step) => (
            <li key={step.code} className="bg-card p-5 sm:p-6">
              <p className="font-mono text-xs tracking-widest text-muted-foreground">
                {step.code}
              </p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="samples-title"
        className="border-t border-border py-12 sm:py-16"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2
              id="samples-title"
              className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              {dictionary.home.samplesTitle}
            </h2>
            <p className="mt-3 text-pretty text-base leading-relaxed text-muted-foreground">
              {dictionary.home.samplesLead}
            </p>
          </div>
          <p className="text-balance font-mono text-xs uppercase tracking-wider text-muted-foreground md:max-w-md md:text-right">
            {dictionary.home.samplesNote}
          </p>
        </div>
        <SampleCaseGrid
          locale={locale}
          dictionary={dictionary}
          sampleCases={profile.sampleCases}
        />
      </section>

      <section
        aria-labelledby="honesty-title"
        className="border-t border-border py-12 sm:py-16"
      >
        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <h2
                id="honesty-title"
                className="text-xl font-semibold tracking-tight sm:text-2xl"
              >
                {dictionary.home.honestyTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {dictionary.home.honestyFootnote}
              </p>
              <PreviewNotice dictionary={dictionary} className="mt-5" />
            </div>
            <ul className="flex flex-col gap-4">
              {dictionary.home.honestyPoints.map((point) => (
                <li
                  key={point}
                  className="flex gap-3 border-t border-border pt-4 text-sm leading-relaxed first:border-t-0 first:pt-0"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-1.5 shrink-0 bg-muted-foreground"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
