'use client'

import { severityStyles } from '@/components/shared/severity'
import { formatBox } from '@/lib/format'
import { groupFindings, SEVERITY_ORDER } from '@/lib/findings'
import { fmt } from '@/lib/i18n/format'
import type { LocaleDictionary } from '@/lib/i18n/types'
import type { SampleCase } from '@/lib/types'
import { cn } from '@/lib/utils'

export function FindingsPanel({
  sampleCase,
  dictionary,
  activeFindingId,
  onSelectFinding,
  codes,
}: {
  sampleCase: SampleCase
  dictionary: LocaleDictionary
  activeFindingId: string | null
  onSelectFinding: (id: string) => void
  codes: Map<string, string>
}) {
  const groups = groupFindings(sampleCase.findings)

  return (
    <section
      aria-labelledby="findings-title"
      className="rounded-lg border border-border bg-card"
    >
      <div className="border-b border-border px-4 py-4">
        <h2
          id="findings-title"
          className="text-base font-semibold tracking-tight"
        >
          {dictionary.compare.findingsTitle}
        </h2>
        <p className="mt-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {fmt(dictionary.compare.findingsCount, {
            count: sampleCase.findings.length,
          })}
        </p>
      </div>
      <div className="flex flex-col gap-6 p-4">
        {SEVERITY_ORDER.map((severity) => {
          const items = groups[severity]
          const styles = severityStyles[severity]
          const copy = dictionary.status[severity]
          return (
            <div key={severity}>
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn('size-2 rounded-full', styles.dot)}
                />
                <h3 className="text-sm font-semibold">{copy.label}</h3>
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                  {items.length}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {copy.description}
              </p>
              {items.length === 0 ? (
                <p className="mt-3 rounded-md border border-dashed border-border px-3 py-3 text-xs text-muted-foreground">
                  {dictionary.compare.groupEmpty}
                </p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {items.map((finding) => {
                    const active = activeFindingId === finding.id
                    const findingCopy = dictionary.findings[finding.code]
                    return (
                      <li key={finding.id}>
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSelectFinding(finding.id)}
                          className={cn(
                            'flex w-full flex-col gap-2 rounded-md border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                            active
                              ? 'border-foreground bg-muted'
                              : 'border-border bg-background hover:bg-muted/60',
                          )}
                        >
                          <span className="flex items-start gap-2.5">
                            <span
                              className={cn(
                                'mt-0.5 inline-flex h-6 min-w-9 shrink-0 items-center justify-center rounded-sm px-1.5 font-mono text-xs font-semibold',
                                styles.badge,
                              )}
                            >
                              {codes.get(finding.id)}
                            </span>
                            <span className="text-sm font-medium leading-snug">
                              {findingCopy.title}
                            </span>
                          </span>
                          <span className="text-sm leading-relaxed text-muted-foreground">
                            {findingCopy.note}
                          </span>
                          <span className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                            <span>
                              {dictionary.compare.findingZone}:{' '}
                              {dictionary.zones[finding.zoneId]}
                            </span>
                            <span>
                              {dictionary.compare.findingBox}:{' '}
                              {formatBox(finding.box)}
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
