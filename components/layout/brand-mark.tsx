import { cn } from '@/lib/utils'

/** Two panes divided by a seal line: the pickup record and the return record. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-7', className)}>
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="3.5"
        className="fill-none stroke-current"
        strokeWidth="1.5"
      />
      <rect x="5" y="5" width="6.5" height="14" className="fill-current" />
      <rect
        x="12.5"
        y="5"
        width="6.5"
        height="14"
        className="fill-none stroke-current"
        strokeWidth="1.5"
      />
    </svg>
  )
}
