'use client'

import { ArrowLeft, FileJson, Printer } from 'lucide-react'
import { CaseSwitcher } from '@/components/compare/case-switcher'
import { IntegrityVerifier } from '@/components/report/integrity-verifier'
import { ReportDocument } from '@/components/report/report-document'
import { ActionButton, ActionLink } from '@/components/shared/action'
import { PageHeading } from '@/components/shared/page-heading'
import { PreviewNotice } from '@/components/shared/preview-notice'
import type { Locale } from '@/lib/i18n/registry'
import { routePathWithQuery } from '@/lib/i18n/routes'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { serializeReport } from '@/lib/report'
import type {
  HandoverReport,
  InspectionProfile,
  SampleCaseId,
} from '@/lib/types'

export function ReportView({
  locale,
  dictionary,
  profile,
  activeCaseId,
  report,
}: {
  locale: Locale
  dictionary: LocaleDictionary
  profile: InspectionProfile
  activeCaseId: SampleCaseId
  report: HandoverReport
}) {
  function handleExport() {
    const json = serializeReport(report, locale)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `handoverproof-${report.caseId}-sample-report.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  }

  function handlePrint() {
    window.print()
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 print:max-w-none print:p-0">
      <div className="print:hidden">
        <PageHeading
          eyebrow={dictionary.report.eyebrow}
          title={dictionary.report.title}
          lead={dictionary.report.lead}
        />
        <div className="mt-6 flex flex-col gap-4">
          <CaseSwitcher
            label={dictionary.report.caseSelectorLabel}
            dictionary={dictionary}
            sampleCases={profile.sampleCases}
            activeCaseId={activeCaseId}
          />
          <PreviewNotice dictionary={dictionary} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ActionLink
            variant="secondary"
            href={routePathWithQuery(locale, 'compare', {
              case: activeCaseId,
            })}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {dictionary.report.backToCompare}
          </ActionLink>
          <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
            <ActionButton variant="secondary" onClick={handleExport}>
              <FileJson aria-hidden="true" className="size-4" />
              {dictionary.report.exportButton}
            </ActionButton>
            <ActionButton onClick={handlePrint}>
              <Printer aria-hidden="true" className="size-4" />
              {dictionary.report.printButton}
            </ActionButton>
          </div>
        </div>
        <p className="mt-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {dictionary.report.exportNotice}
        </p>
        <div className="mt-6 h-px bg-border" aria-hidden="true" />
      </div>

      <div className="mt-8 print:mt-0">
        <ReportDocument report={report} dictionary={dictionary} />
      </div>
      <IntegrityVerifier report={report} dictionary={dictionary} />
    </div>
  )
}
