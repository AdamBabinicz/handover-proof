import type { ReactNode } from 'react'
import type { LocaleDictionary } from '@/lib/i18n/types'
import { cn } from '@/lib/utils'

export function PreviewNotice({
  dictionary,
  children,
  className,
}: {
  dictionary: LocaleDictionary
  children?: ReactNode
  className?: string
}) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-3 rounded-md border border-border bg-muted px-4 py-3',
        className,
      )}
    >
      <span className="mt-0.5 inline-flex shrink-0 items-center rounded-sm border border-foreground/30 px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-widest text-foreground">
        {dictionary.common.previewMode}
      </span>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {children ?? dictionary.common.previewNotice}
      </p>
    </div>
  )
}
