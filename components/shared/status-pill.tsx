import type { Severity } from '@/lib/types'
import { cn } from '@/lib/utils'
import { severityStyles } from './severity'

export function SeverityPill({
  severity,
  label,
  className,
}: {
  severity: Severity
  label: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border px-2 py-1 font-mono text-xs uppercase tracking-wider',
        severityStyles[severity].pill,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-1.5 rounded-full', severityStyles[severity].dot)}
      />
      {label}
    </span>
  )
}
