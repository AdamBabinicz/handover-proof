import { BrandMark } from '@/components/layout/brand-mark'
import { SeverityPill } from '@/components/shared/status-pill'
import { severityStyles } from '@/components/shared/severity'
import { formatBox } from '@/lib/format'
import { buildFindingCodes, SEVERITY_ORDER } from '@/lib/findings'
import { fmt } from '@/lib/i18n/format'
import type { LocaleDictionary } from '@/lib/i18n/types'
import type { HandoverRecordMeta, HandoverReport } from '@/lib/types'
import { cn } from '@/lib/utils'

function MetaRow({
  label,
  value,
  mono,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="contents">
      <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </dt>
      <dd className={cn('break-words', mono && 'font-mono text-xs')}>{value}</dd>
    </div>
  )
}

function RecordBlock({
  record,
  dictionary,
}: {
  record: HandoverRecordMeta
  dictionary: LocaleDictionary
}) {
  const sideCopy = dictionary.sides[record.side]
  const zoneNames = record.zoneIds
    .map((zoneId) => dictionary.zones[zoneId])
    .join(', ')

  return (
    <section
      aria-label={fmt(dictionary.report.recordTitle, { side: sideCopy.label })}
      className="rounded-md border border-border bg-background p-4 print:break-inside-avoid print:p-3"
    >
      <h3 className="flex items-center justify-between gap-2 text-sm font-semibold">
        <span>{fmt(dictionary.report.recordTitle, { side: sideCopy.label })}</span>
        <span className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {sideCopy.short}
        </span>
      </h3>
      <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-sm sm:grid-cols-[8rem_minmax(0,1fr)] print:mt-2 print:grid-cols-[6.5rem_minmax(0,1fr)] print:gap-x-3 print:gap-y-0.5 print:text-xs">
        <MetaRow
          label={dictionary.report.recordReference}
          value={record.reference}
          mono
        />
        <MetaRow
          label={dictionary.report.recordCaptured}
          value={record.capturedAt ?? dictionary.common.pendingValue}
        />
        <MetaRow label={dictionary.report.recordZones} value={zoneNames} />
        <MetaRow
          label={dictionary.report.recordMedia}
          value={String(record.mediaCount)}
          mono
        />
        <MetaRow
          label={dictionary.report.recordFormat}
          value={record.targetFormat.toUpperCase()}
          mono
        />
      </dl>
      <div className="mt-4 border-t border-border pt-3 print:mt-2.5 print:pt-2">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {dictionary.report.recordHashes}
        </p>
        <ul className="mt-2 flex flex-col gap-1.5 print:mt-1.5 print:gap-1">
          {record.hashes.map((hash) => {
            const verified = Boolean(hash.value)
            return (
              <li
                key={hash.id}
                className={cn(
                  'rounded-sm border bg-card px-2 py-1.5 font-mono text-xs print:px-2 print:py-1 print:text-[9.5px] print:leading-tight',
                  verified ? 'border-border' : 'border-dashed border-border',
                )}
              >
                <span className="block break-all text-muted-foreground">
                  {hash.assetName}
                </span>
                <span className="break-all">
                  {hash.algorithm}:{hash.value ?? '—'}
                </span>
                <span className="text-muted-foreground">
                  {' '}
                  ·{' '}
                  {verified
                    ? dictionary.report.hashVerified
                    : dictionary.report.hashPending}
                </span>
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground print:mt-1.5 print:text-[10px] print:leading-snug">
          {dictionary.report.hashesHint}
        </p>
      </div>
    </section>
  )
}

export function ReportDocument({
  report,
  dictionary,
}: {
  report: HandoverReport
  dictionary: LocaleDictionary
}) {
  const codes = buildFindingCodes(report.findings)

  return (
    <article className="mx-auto w-full max-w-4xl rounded-lg border border-border bg-card p-5 shadow-sm sm:p-8 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
      <header className="flex flex-col gap-5 border-b-2 border-foreground pb-5 sm:flex-row sm:items-start sm:justify-between print:gap-3 print:pb-3">
        <div className="flex items-start gap-3">
          <BrandMark className="size-9 shrink-0" />
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {dictionary.brand.name}
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              {dictionary.report.documentTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {dictionary.report.documentSubtitle}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
          <span className="inline-flex whitespace-nowrap rounded-sm border border-foreground px-2 py-1 font-mono text-[11px] uppercase tracking-widest">
            {dictionary.report.previewStamp}
          </span>
          <dl className="flex flex-col gap-2 font-mono text-xs sm:items-end">
            <div className="flex flex-col gap-0.5">
              <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {dictionary.report.reportIdLabel}
              </dt>
              <dd className="break-words">{report.id}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {dictionary.report.generatedLabel}
              </dt>
              <dd>{report.generatedAt ?? dictionary.report.generatedPending}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 print:mt-3.5 print:gap-3">
        <RecordBlock record={report.pickup} dictionary={dictionary} />
        <RecordBlock record={report.return} dictionary={dictionary} />
      </div>

      <section aria-labelledby="report-summary-title" className="mt-6 print:mt-3.5 print:break-inside-avoid">
        <h3
          id="report-summary-title"
          className="text-sm font-semibold tracking-tight"
        >
          {dictionary.report.summaryTitle}
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-3">
          {SEVERITY_ORDER.map((severity) => (
            <div key={severity} className="bg-background px-4 py-3 print:py-1.5">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-1.5 rounded-full',
                    severityStyles[severity].dot,
                  )}
                />
                {dictionary.status[severity].label}
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold print:mt-0.5 print:text-xl">
                {report.summary[severity]}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="report-findings-title" className="mt-6 print:mt-3.5">
        <h3
          id="report-findings-title"
          className="text-sm font-semibold tracking-tight"
        >
          {dictionary.report.findingsTitle}
        </h3>
        <div className="mt-3 overflow-hidden rounded-md border border-border">
          <div
            aria-hidden="true"
            className="hidden gap-3 bg-muted px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground md:grid md:grid-cols-[12rem_minmax(0,1fr)_11.5rem_7rem] print:grid print:grid-cols-[10.5rem_minmax(0,1fr)_7.25rem_5.5rem] print:gap-2 print:py-1.5 print:text-[10px]"
          >
            <span>{dictionary.report.columnClass}</span>
            <span>{dictionary.report.columnFinding}</span>
            <span>{dictionary.report.columnZone}</span>
            <span>{dictionary.report.columnBox}</span>
          </div>
          <ul>
            {report.findings.map((finding) => (
              <li
                key={finding.id}
                className="grid gap-2 border-t border-border px-3 py-3 first:border-t-0 md:grid-cols-[12rem_minmax(0,1fr)_11.5rem_7rem] md:items-start md:gap-3 print:break-inside-avoid print:grid-cols-[10.5rem_minmax(0,1fr)_7.25rem_5.5rem] print:items-start print:gap-2 print:py-1.5"
              >
                <div>
                  <SeverityPill
                    severity={finding.severity}
                    label={dictionary.status[finding.severity].label}
                    className="print:px-1.5 print:py-0.5 print:text-[10px] print:tracking-wide"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    <span className="mr-2 font-mono text-xs text-muted-foreground">
                      {codes.get(finding.id)}
                    </span>
                    {dictionary.findings[finding.code].title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground print:text-xs print:leading-snug">
                    {dictionary.findings[finding.code].note}
                  </p>
                </div>
                <div className="font-mono text-xs text-muted-foreground md:pt-0.5">
                  {dictionary.zones[finding.zoneId]}
                </div>
                <div className="font-mono text-xs text-muted-foreground md:pt-0.5">
                  {formatBox(finding.box)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="report-attestation-title"
        className="mt-6 rounded-md border border-border bg-background p-4 sm:p-5 print:mt-3.5 print:break-inside-avoid print:p-3"
      >
        <h3
          id="report-attestation-title"
          className="text-sm font-semibold tracking-tight"
        >
          {dictionary.report.attestationTitle}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground print:mt-1.5 print:text-xs print:leading-snug">
          {dictionary.report.attestationBody}
        </p>
        <div className="mt-7 grid break-inside-avoid gap-6 sm:grid-cols-2 print:mt-4 print:gap-4">
          {[
            dictionary.report.signaturePickup,
            dictionary.report.signatureReturn,
          ].map((label) => (
            <div key={label}>
              <div aria-hidden="true" className="h-9 border-b border-foreground print:h-6" />
              <p className="mt-2 text-sm font-medium">{label}</p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {dictionary.report.signatureLine}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-6 border-t border-border pt-4 font-mono text-[11px] uppercase leading-relaxed tracking-wider text-muted-foreground print:mt-3.5 print:pt-2.5 print:text-[10px]">
        {dictionary.report.documentFooter}
      </footer>
    </article>
  )
}
