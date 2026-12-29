'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { severityStyles } from '@/components/shared/severity'
import type { LocaleDictionary } from '@/lib/i18n/types'
import type { SampleCase, SampleCaseId } from '@/lib/types'
import { cn } from '@/lib/utils'

export function CaseSwitcher({
  label,
  dictionary,
  sampleCases,
  activeCaseId,
}: {
  label: string
  dictionary: LocaleDictionary
  sampleCases: SampleCase[]
  activeCaseId: SampleCaseId
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function select(caseId: SampleCaseId) {
    if (caseId === activeCaseId) return
    const params = new URLSearchParams(searchParams.toString())
    params.set('case', caseId)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {sampleCases.map((sampleCase) => {
        const active = sampleCase.id === activeCaseId
        return (
          <button
            key={sampleCase.id}
            type="button"
            aria-pressed={active}
            onClick={() => select(sampleCase.id)}
            className={cn(
              'inline-flex min-h-11 items-center gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              active
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-card text-foreground hover:bg-muted',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'size-1.5 shrink-0 rounded-full',
                severityStyles[sampleCase.featuredSeverity].dot,
              )}
            />
            <span className="font-medium">
              {dictionary.cases[sampleCase.id].title}
            </span>
          </button>
        )
      })}
    </div>
  )
}
