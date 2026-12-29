'use client'

import { ArrowLeft, ArrowRight, Columns2, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CaseSwitcher } from '@/components/compare/case-switcher'
import { CompareStage, type CompareMode } from '@/components/compare/compare-stage'
import { FindingsPanel } from '@/components/compare/findings-panel'
import { ActionLink } from '@/components/shared/action'
import { PageHeading } from '@/components/shared/page-heading'
import { PreviewNotice } from '@/components/shared/preview-notice'
import { severityStyles } from '@/components/shared/severity'
import { buildFindingCodes, SEVERITY_ORDER } from '@/lib/findings'
import type { Locale } from '@/lib/i18n/registry'
import { routePath, routePathWithQuery } from '@/lib/i18n/routes'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { clampStagePercent } from '@/lib/stage'
import type { InspectionProfile, SampleCaseId } from '@/lib/types'
import { cn } from '@/lib/utils'

export function CompareView({
  locale,
  dictionary,
  profile,
  initialCaseId,
  liveModelAvailable,
}: {
  locale: Locale
  dictionary: LocaleDictionary
  profile: InspectionProfile
  initialCaseId: SampleCaseId
  liveModelAvailable: boolean
}) {
  const sampleCase =
    profile.sampleCases.find((item) => item.id === initialCaseId) ??
    profile.sampleCases[0]

  const [mode, setMode] = useState<CompareMode>('slider')
  const [position, setPosition] = useState(50)
  const [selection, setSelection] = useState<{
    caseId: SampleCaseId
    id: string | null
  }>({ caseId: sampleCase.id, id: null })

  const activeFindingId =
    selection.caseId === sampleCase.id ? selection.id : null
  const codes = useMemo(
    () => buildFindingCodes(sampleCase.findings),
    [sampleCase],
  )

  function selectFinding(id: string) {
    setSelection({ caseId: sampleCase.id, id })
  }

  function updatePosition(value: number) {
    setPosition(clampStagePercent(value))
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <PageHeading
        eyebrow={dictionary.compare.eyebrow}
        title={dictionary.compare.title}
        lead={dictionary.compare.lead}
      />

      <div className="mt-6 flex flex-col gap-4">
        <CaseSwitcher
          label={dictionary.compare.caseSelectorLabel}
          dictionary={dictionary}
          sampleCases={profile.sampleCases}
          activeCaseId={sampleCase.id}
        />
        <PreviewNotice dictionary={dictionary} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_23rem]">
        <section className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label={dictionary.compare.modeLabel}
              className="flex items-center rounded-md border border-border bg-card p-0.5"
            >
              <button
                type="button"
                aria-pressed={mode === 'slider'}
                onClick={() => setMode('slider')}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-sm px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  mode === 'slider'
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <SlidersHorizontal aria-hidden="true" className="size-4" />
                {dictionary.compare.modeSlider}
              </button>
              <button
                type="button"
                aria-pressed={mode === 'side-by-side'}
                onClick={() => setMode('side-by-side')}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-sm px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  mode === 'side-by-side'
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Columns2 aria-hidden="true" className="size-4" />
                {dictionary.compare.modeSideBySide}
              </button>
            </div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {dictionary.sides.pickup.label} {'→'} {dictionary.sides.return.label}
            </p>
          </div>

          <CompareStage
            sampleCase={sampleCase}
            dictionary={dictionary}
            mode={mode}
            position={position}
            onPositionChange={updatePosition}
            activeFindingId={activeFindingId}
            onSelectFinding={selectFinding}
            codes={codes}
          />

          {mode === 'slider' ? (
            <div className="mt-4">
              <label
                htmlFor="wipe-slider"
                className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
              >
                {dictionary.compare.sliderLabel}
              </label>
              <input
                id="wipe-slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(position)}
                onChange={(event) => updatePosition(Number(event.target.value))}
                aria-valuetext={`${Math.round(position)}%`}
                className="mt-1 block h-11 w-full cursor-ew-resize accent-foreground"
              />
              <p className="text-sm leading-relaxed text-muted-foreground">
                {dictionary.compare.sliderHelp}
              </p>
            </div>
          ) : null}

          <ul
            aria-label={dictionary.compare.legendLabel}
            className="mt-4 flex flex-wrap gap-x-5 gap-y-2"
          >
            {SEVERITY_ORDER.map((severity) => (
              <li
                key={severity}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-2 rounded-full',
                    severityStyles[severity].dot,
                  )}
                />
                {dictionary.status[severity].label}
              </li>
            ))}
          </ul>
        </section>

        <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <FindingsPanel
            sampleCase={sampleCase}
            dictionary={dictionary}
            activeFindingId={activeFindingId}
            onSelectFinding={selectFinding}
            codes={codes}
          />
        </aside>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <ActionLink variant="secondary" href={routePath(locale, 'inspect')}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          {dictionary.compare.backToInspection}
        </ActionLink>
        <ActionLink
          href={routePathWithQuery(locale, 'report', { case: sampleCase.id })}
        >
          {dictionary.compare.nextStep}
          <ArrowRight aria-hidden="true" className="size-4" />
        </ActionLink>
      </div>

      <section className="mt-10 grid gap-4 border-t border-border pt-8 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold">
            {dictionary.compare.disclaimerTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {dictionary.compare.disclaimerBody}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-semibold">
            {dictionary.compare.liveStatusTitle}
          </h2>
          <dl className="mt-3 flex flex-col gap-2 text-sm">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                {dictionary.common.liveModelLabel}
              </dt>
              <dd className="font-medium">
                {liveModelAvailable
                  ? dictionary.compare.liveStatusOn
                  : dictionary.compare.liveStatusOff}
              </dd>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                {dictionary.benchmark.statusModelLabel}
              </dt>
              <dd className="font-mono text-xs text-muted-foreground">
                {profile.model.label} · {profile.model.baseUrl}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  )
}
